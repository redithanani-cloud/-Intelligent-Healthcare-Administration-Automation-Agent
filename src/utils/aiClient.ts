import type { ChatAttachment, LanguageCode, RoomId } from '../types.ts';

interface StreamCallbacks {
  onMeta: (meta: { roomId: RoomId; isEmergency: boolean; cached: boolean }) => void;
  onRoute: (roomId: RoomId) => void;
  onDelta: (text: string) => void;
  onDone: (info: { roomId: RoomId; cached?: boolean }) => void;
  onError: (message: string) => void;
}

const CLIENT_CACHE_KEY = 'medi_adim_ai_cache_v1';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

interface CachedClientEntry {
  text: string;
  roomId: RoomId;
  isEmergency: boolean;
  ts: number;
}

function readClientCache(): Record<string, CachedClientEntry> {
  try {
    const raw = localStorage.getItem(CLIENT_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CachedClientEntry>;
  } catch {
    return {};
  }
}

function writeClientCache(cache: Record<string, CachedClientEntry>): void {
  try {
    const keys = Object.keys(cache);
    if (keys.length > 40) {
      const sorted = keys.sort((a, b) => (cache[a]?.ts ?? 0) - (cache[b]?.ts ?? 0));
      for (const old of sorted.slice(0, keys.length - 40)) {
        delete cache[old];
      }
    }
    localStorage.setItem(CLIENT_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore quota errors
  }
}

export function clearClientAiCache(): void {
  try {
    localStorage.removeItem(CLIENT_CACHE_KEY);
  } catch {
    // ignore
  }
}

function makeCacheKey(lang: LanguageCode, query: string): string {
  return `${lang}::${query.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

export async function streamAiQuery(
  params: {
    message: string;
    language: LanguageCode;
    attachments: ChatAttachment[];
    history: Array<{ role: 'user' | 'assistant'; content: string }>;
    useCache: boolean;
    signal?: AbortSignal;
  },
  callbacks: StreamCallbacks
): Promise<void> {
  const { message, language, attachments, history, useCache, signal } = params;
  const isCacheable = useCache && attachments.length === 0 && history.length === 0 && message.trim().length >= 4;

  if (isCacheable) {
    const cache = readClientCache();
    const key = makeCacheKey(language, message);
    const entry = cache[key];
    if (entry && Date.now() - entry.ts < CACHE_TTL_MS) {
      callbacks.onMeta({ roomId: entry.roomId, isEmergency: entry.isEmergency, cached: true });
      callbacks.onDelta(entry.text);
      callbacks.onDone({ roomId: entry.roomId, cached: true });
      return;
    }
  }

  let res: Response;
  try {
    res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        message,
        language,
        useCache,
        history: history.slice(-6),
        attachments: attachments.map((a) => ({
          name: a.name,
          mimeType: a.mimeType,
          dataBase64: a.dataBase64,
          textContent: a.textContent,
        })),
      }),
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    callbacks.onError('Network error while connecting to the AI service. Please check your connection and try again.');
    return;
  }

  if (!res.ok) {
    let errText = 'AI service is currently unavailable. Please try again.';
    try {
      const data = await res.json();
      if (typeof data?.error === 'string') errText = data.error;
    } catch {
      // keep default
    }
    callbacks.onError(errText);
    return;
  }

  const reader = res.body?.getReader();
  if (!reader) {
    callbacks.onError('Unable to read streaming response from server.');
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  let lastRoomId: RoomId = 'general-medicine';
  let lastEmergency = false;
  let wasCached = false;

  while (true) {
    let chunk;
    try {
      chunk = await reader.read();
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      callbacks.onError('Connection interrupted while receiving the AI response.');
      return;
    }
    if (chunk.done) break;
    buffer += decoder.decode(chunk.value, { stream: true });

    const lines = buffer.split('\n\n');
    buffer = lines.pop() ?? '';

    for (const block of lines) {
      const trimmed = block.trim();
      if (!trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr) continue;
      let event: Record<string, unknown>;
      try {
        event = JSON.parse(jsonStr) as Record<string, unknown>;
      } catch {
        continue;
      }

      if (event.type === 'meta') {
        lastRoomId = (event.roomId as RoomId) || 'general-medicine';
        lastEmergency = Boolean(event.isEmergency);
        wasCached = Boolean(event.cached);
        callbacks.onMeta({ roomId: lastRoomId, isEmergency: lastEmergency, cached: wasCached });
      } else if (event.type === 'route') {
        lastRoomId = (event.roomId as RoomId) || lastRoomId;
        callbacks.onRoute(lastRoomId);
      } else if (event.type === 'delta' && typeof event.text === 'string') {
        fullText += event.text;
        callbacks.onDelta(event.text);
      } else if (event.type === 'error' && typeof event.error === 'string') {
        callbacks.onError(event.error);
        return;
      } else if (event.type === 'done') {
        if (typeof event.roomId === 'string') lastRoomId = event.roomId as RoomId;
        if (isCacheable && fullText.trim().length > 20) {
          const cache = readClientCache();
          cache[makeCacheKey(language, message)] = {
            text: fullText.trim(),
            roomId: lastRoomId,
            isEmergency: lastEmergency,
            ts: Date.now(),
          };
          writeClientCache(cache);
        }
        callbacks.onDone({ roomId: lastRoomId, cached: wasCached });
      }
    }
  }
}

export async function readFileAsAttachment(file: File): Promise<{ attachment?: ChatAttachment; error?: string }> {
  const MAX_BYTES = 5 * 1024 * 1024;
  if (file.size > MAX_BYTES) {
    return { error: `"${file.name}" exceeds the 5 MB demo upload limit.` };
  }

  const allowedImages = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isText = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');

  if (!allowedImages.includes(file.type) && !isPdf && !isText) {
    return { error: `Unsupported format for "${file.name}". Please upload PNG, JPG, WebP, PDF, or TXT.` };
  }

  const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (isText) {
    const textContent = (await file.text()).slice(0, 12000);
    return {
      attachment: {
        id,
        name: file.name,
        mimeType: 'text/plain',
        sizeBytes: file.size,
        textContent,
      },
    };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve({ error: `Could not read "${file.name}".` });
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : '';
      resolve({
        attachment: {
          id,
          name: file.name,
          mimeType: isPdf ? 'application/pdf' : file.type,
          sizeBytes: file.size,
          dataBase64: base64,
          previewUrl: allowedImages.includes(file.type) ? result : undefined,
        },
      });
    };
    reader.readAsDataURL(file);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
