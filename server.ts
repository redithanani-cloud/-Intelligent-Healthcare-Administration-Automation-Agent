import express from "express";
import type { Request, Response } from "express";
import { createServer as createViteServer } from "vite";
import path from "node:path";
import fs from "node:fs";
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === "production";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const SUPPORTED_LANGUAGES = new Map<string, string>([
  ["en", "English"],
  ["te", "Telugu (తెలుగు)"],
  ["hi", "Hindi (हिन्दी)"],
  ["ta", "Tamil (தமிழ்)"],
  ["kn", "Kannada (ಕನ್ನಡ)"],
]);

const VALID_ROOMS = new Set<string>([
  "general-medicine",
  "cardiology",
  "dermatology",
  "dental",
  "eye",
  "neurology",
  "orthopedics",
  "pediatrics",
  "ent",
  "emergency",
]);

// Safe in-memory server cache for general educational queries without attachments
interface CacheEntry {
  text: string;
  roomId: string;
  isEmergency: boolean;
  createdAt: number;
}
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes
const MAX_CACHE_ENTRIES = 120;
const responseCache = new Map<string, CacheEntry>();

function buildCacheKey(lang: string, query: string): string {
  return `${lang}::${query.trim().toLowerCase().replace(/\s+/g, " ")}`;
}

function getCached(key: string): CacheEntry | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.createdAt > CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }
  return entry;
}

function setCached(key: string, value: CacheEntry): void {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, value);
}

// Allowed MIME types for multimodal upload (strict allowlist)
const ALLOWED_MIME_TYPES = new Set<string>([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
]);

const MAX_ATTACHMENT_BASE64_LEN = 7_500_000; // ~5.5MB binary

function detectEmergencyKeywords(text: string): boolean {
  const lower = text.toLowerCase();
  const patterns = [
    "chest pain",
    "can't breathe",
    "cannot breathe",
    "shortness of breath",
    "severe bleeding",
    "unconscious",
    "stroke",
    "heart attack",
    "seizure",
    "suicide",
    "overdose",
    "choking",
    "anaphylaxis",
    "severe burn",
    "poisoning",
    // Telugu
    "ఛాతీ నొప్పి",
    "ఊపిరి",
    "అపస్మారక",
    "గుండెపోటు",
    // Hindi
    "सीने में दर्द",
    "सांस नहीं",
    "बेहोश",
    "दिल का दौरा",
    // Tamil
    "நெஞ்சு வலி",
    "மூச்சுத் திணறல்",
    "மயக்கம்",
    "மாரடைப்பு",
    // Kannada
    "ಎದೆ ನೋವು",
    "ಉಸಿರಾಟ",
    "ಪ್ರಜ್ಞೆ",
    "ಹೃದಯಾಘಾತ",
  ];
  return patterns.some((p) => lower.includes(p));
}

function detectFallbackRoom(text: string): string {
  const q = text.toLowerCase();
  if (detectEmergencyKeywords(q)) return "emergency";
  if (/heart|cardio|pulse|bp|blood pressure|palpitation|గుండె|హృదయ|दिल|हृदय|இதய|ಹೃದಯ/.test(q)) {
    return "cardiology";
  }
  if (/brain|migraine|headache|dizzy|nerve|numb|memory|తలనొప్పి|మెదడు|सिरदर्द|दिमाग|தலைவலி|மூளை|ತಲೆನೋವು|ಮೆದುಳು/.test(q)) {
    return "neurology";
  }
  if (/skin|rash|acne|itch|eczema|hair|allergy|చర్మం|त्वचा|தோல்|ಚರ್ಮ/.test(q)) {
    return "dermatology";
  }
  if (/tooth|teeth|gum|dental|cavity|jaw|పన్ను|దంత|दांत|பல்|ಹಲ್ಲು/.test(q)) {
    return "dental";
  }
  if (/eye|vision|blur|cataract|red eye|glasses|కన్ను|ఆంఖ్|आंख|கண்|ಕಣ್ಣು/.test(q)) {
    return "eye";
  }
  if (/bone|joint|knee|back pain|spine|fracture|muscle|arthritis|మోకాలు|కీళ్ళు|हड्डी|जोड़|எலும்பு|மூட்டு|ಮೂಳೆ|ಸಂಧಿ/.test(q)) {
    return "orthopedics";
  }
  if (/child|baby|kid|infant|pediatric|vaccination|పిల్లలు|శిశువు|बच्चा|शिशु|குழந்தை|ಮಗು/.test(q)) {
    return "pediatrics";
  }
  if (/ear|nose|throat|sinus|tonsil|hearing|cold|cough|గొంతు|చెవి|ముక్కు|गला|कान|नाक|காது|மூக்கு|தொண்டை|ಕಿವಿ|ಮೂಗು|ಗಂಟಲು/.test(q)) {
    return "ent";
  }
  return "general-medicine";
}

function buildSystemInstruction(languageLabel: string): string {
  return [
    `You are Medi Adim ai, a helpful, concise multilingual healthcare administrative and general health education assistant.`,
    `ALWAYS respond in ${languageLabel}, regardless of which language the user wrote in (unless the user explicitly asks to translate).`,
    `Keep medical terminology simple and understandable with relatable everyday examples.`,
    `STRICT SAFETY RULES:`,
    `1. NEVER diagnose a disease, condition, or test result.`,
    `2. NEVER prescribe medicines or invent medication dosages. For medication questions, advise consulting a qualified doctor or pharmacist.`,
    `3. Clearly state briefly that AI responses may be inaccurate and recommend consulting a qualified doctor for medical evaluation.`,
    `4. If emergency warning signs are mentioned (chest pain, breathing difficulty, unconsciousness, stroke signs, severe bleeding), prioritize urgent emergency guidance immediately.`,
    `5. For attached images or documents, provide ONLY general educational context or administrative explanation—never claim the image confirms a medical condition.`,
    `FORMATTING & ROUTING:`,
    `First line MUST be a single routing tag choosing the best virtual hospital information room (this is strictly for administrative navigation, NOT diagnosis):`,
    `[[ROOM:room-id]] where room-id is one of: general-medicine, cardiology, dermatology, dental, eye, neurology, orthopedics, pediatrics, ent, emergency.`,
    `Then output a concise, clear, scannable response (roughly 120–240 words unless a document summary requires slightly more) using short paragraphs and clean bullet points ("- ") without markdown code blocks.`,
    `Include: (a) Simple explanation or everyday example, (b) Safe, non-prescriptive general self-care or preparation tips, (c) When to seek qualified medical care.`,
  ].join("\n");
}

function stripRoutingTag(raw: string): { cleanText: string; roomId: string | null } {
  const match = raw.match(/\[\[ROOM:([a-z-]+)\]\]/);
  if (!match) {
    return { cleanText: raw, roomId: null };
  }
  const candidate = match[1].trim();
  const roomId = VALID_ROOMS.has(candidate) ? candidate : null;
  const cleanText = raw.replace(/\[\[ROOM:[a-z-]+\]\]\s*/, "").trimStart();
  return { cleanText, roomId };
}

interface IncomingAttachment {
  name: string;
  mimeType: string;
  dataBase64?: string;
  textContent?: string;
}

interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

function writeSse(res: Response, payload: Record<string, unknown>): void {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "12mb" }));

  // Health check endpoint
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      supportedLanguages: Array.from(SUPPORTED_LANGUAGES.keys()),
    });
  });

  // Streaming multilingual AI chat endpoint
  app.post("/api/ai/chat", async (req: Request, res: Response) => {
    const rawMessage = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const langCode = typeof req.body?.language === "string" && SUPPORTED_LANGUAGES.has(req.body.language)
      ? req.body.language
      : "en";
    const languageLabel = SUPPORTED_LANGUAGES.get(langCode) ?? "English";
    const useCache = req.body?.useCache !== false;

    const rawAttachments = Array.isArray(req.body?.attachments) ? req.body.attachments : [];
    const attachments: IncomingAttachment[] = [];
    for (const att of rawAttachments.slice(0, 3)) {
      if (!att || typeof att !== "object") continue;
      const mimeType = typeof att.mimeType === "string" ? att.mimeType.toLowerCase() : "";
      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({ error: `Unsupported file type: ${mimeType || "unknown"}. Use PNG, JPG, WebP, PDF, or TXT.` });
        return;
      }
      if (typeof att.dataBase64 === "string" && att.dataBase64.length > MAX_ATTACHMENT_BASE64_LEN) {
        res.status(400).json({ error: "Attached file is too large. Please upload files under 5 MB." });
        return;
      }
      attachments.push({
        name: typeof att.name === "string" ? att.name.slice(0, 120) : "attachment",
        mimeType,
        dataBase64: typeof att.dataBase64 === "string" ? att.dataBase64 : undefined,
        textContent: typeof att.textContent === "string" ? att.textContent.slice(0, 12000) : undefined,
      });
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const history: ChatHistoryTurn[] = rawHistory
      .filter((t: unknown): t is ChatHistoryTurn => {
        if (!t || typeof t !== "object") return false;
        const turn = t as Record<string, unknown>;
        return (turn.role === "user" || turn.role === "assistant") && typeof turn.content === "string";
      })
      .slice(-6)
      .map((t: ChatHistoryTurn) => ({
        role: t.role,
        content: t.content.slice(0, 1500),
      }));

    if (!rawMessage && attachments.length === 0) {
      res.status(400).json({ error: "Please enter a question or attach a supported file." });
      return;
    }

    if (rawMessage.length > 2500) {
      res.status(400).json({ error: "Message is too long. Please keep questions under 2,500 characters." });
      return;
    }

    const isEmergency = detectEmergencyKeywords(rawMessage);
    const fallbackRoom = detectFallbackRoom(rawMessage);

    // Check server-side cache strictly for standalone educational questions (no attachments, no multi-turn context)
    const isCacheable = useCache && attachments.length === 0 && history.length === 0 && rawMessage.length >= 4;
    const cacheKey = isCacheable ? buildCacheKey(langCode, rawMessage) : "";
    if (isCacheable) {
      const hit = getCached(cacheKey);
      if (hit) {
        res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders?.();
        writeSse(res, { type: "meta", roomId: hit.roomId, isEmergency: hit.isEmergency || isEmergency, cached: true });
        writeSse(res, { type: "delta", text: hit.text });
        writeSse(res, { type: "done", roomId: hit.roomId, cached: true });
        res.end();
        return;
      }
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: "AI service is currently unavailable because the Gemini API key is not configured on the server. Please check Settings > Secrets.",
      });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    // Send initial routing hint immediately so the robot starts walking smoothly
    writeSse(res, { type: "meta", roomId: fallbackRoom, isEmergency, cached: false });

    const abortController = new AbortController();
    req.on("close", () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    try {
      const contentBlocks: Array<Record<string, unknown>> = [];

      if (history.length > 0) {
        const contextLines = history.map((turn) =>
          `${turn.role === "user" ? "User" : "Assistant"}: ${turn.content}`
        );
        contentBlocks.push({
          type: "text",
          text: `Recent conversation context:\n${contextLines.join("\n")}\n\nRespond to the latest user message in ${languageLabel}.`,
        });
      }

      for (const att of attachments) {
        if (att.mimeType.startsWith("image/") && att.dataBase64) {
          contentBlocks.push({
            type: "image",
            mime_type: att.mimeType,
            data: att.dataBase64,
          });
        } else if (att.mimeType === "application/pdf" && att.dataBase64) {
          contentBlocks.push({
            type: "document",
            mime_type: "application/pdf",
            data: att.dataBase64,
          });
        } else if (att.textContent) {
          contentBlocks.push({
            type: "text",
            text: `Attached text file (${att.name}):\n${att.textContent}`,
          });
        }
      }

      contentBlocks.push({
        type: "text",
        text: rawMessage || "Please summarize and explain the attached document or image in simple educational terms without making a diagnosis.",
      });

      const stream = await ai.interactions.create({
        model: "gemini-helium",
        input: contentBlocks as unknown as string,
        system_instruction: buildSystemInstruction(languageLabel),
        generation_config: { thinking_level: "minimal" },
        stream: true,
        store: false,
      });

      let rawBuffer = "";
      let tagParsed = false;
      let resolvedRoomId = fallbackRoom;
      let fullCleanText = "";

      for await (const event of stream) {
        if (abortController.signal.aborted || res.writableEnded) {
          break;
        }
        if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
          const chunk = event.delta.text;
          if (!tagParsed) {
            rawBuffer += chunk;
            if (rawBuffer.includes("]]")) {
              const { cleanText, roomId } = stripRoutingTag(rawBuffer);
              tagParsed = true;
              if (roomId && roomId !== resolvedRoomId) {
                resolvedRoomId = roomId;
                writeSse(res, { type: "route", roomId: resolvedRoomId });
              }
              if (cleanText) {
                fullCleanText += cleanText;
                writeSse(res, { type: "delta", text: cleanText });
              }
            } else if (rawBuffer.length > 48) {
              // No routing tag was sent; flush safely
              tagParsed = true;
              fullCleanText += rawBuffer;
              writeSse(res, { type: "delta", text: rawBuffer });
            }
          } else {
            fullCleanText += chunk;
            writeSse(res, { type: "delta", text: chunk });
          }
        }
      }

      if (!tagParsed && rawBuffer) {
        const { cleanText, roomId } = stripRoutingTag(rawBuffer);
        if (roomId && roomId !== resolvedRoomId) {
          resolvedRoomId = roomId;
          writeSse(res, { type: "route", roomId: resolvedRoomId });
        }
        if (cleanText) {
          fullCleanText += cleanText;
          writeSse(res, { type: "delta", text: cleanText });
        }
      }

      if (isCacheable && fullCleanText.trim().length > 20) {
        setCached(cacheKey, {
          text: fullCleanText.trim(),
          roomId: resolvedRoomId,
          isEmergency,
          createdAt: Date.now(),
        });
      }

      if (!res.writableEnded) {
        writeSse(res, { type: "done", roomId: resolvedRoomId, isEmergency });
        res.end();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown AI service error";
      console.error("AI chat error:", message);
      if (!res.writableEnded) {
        let userFriendly = "The AI assistant is temporarily unavailable. Please try again in a moment.";
        if (/403|PERMISSION_DENIED|API_KEY_INVALID/i.test(message)) {
          userFriendly = "AI service authentication failed. Please check the Gemini API key in Settings > Secrets.";
        } else if (/429|RESOURCE_EXHAUSTED/i.test(message)) {
          userFriendly = "AI request quota has been reached. Please wait a moment and try again.";
        }
        writeSse(res, { type: "error", error: userFriendly });
        res.end();
      }
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (req: Request, res: Response) => {
      if (req.path.startsWith("/api/")) {
        res.status(404).json({ error: "API route not found" });
        return;
      }
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(500).send("Application build not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Medi Adim ai server running on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
