import { useEffect, useRef } from 'react';
import {
  FileText,
  Info,
  MessageSquarePlus,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ChatAttachment, ChatMessage, HospitalRoom, LanguageCode } from '../types.ts';
import type { SpeechController } from '../hooks/useSpeechSynthesis.ts';
import { UI_STRINGS } from '../utils/i18n.ts';
import { formatBytes } from '../utils/aiClient.ts';
import { AiSearchBar } from './AiSearchBar.tsx';
import { AiResponseCard } from './AiResponseCard.tsx';

interface AiAssistantViewProps {
  messages: ChatMessage[];
  inputValue: string;
  onInputChange: (val: string) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  attachments: ChatAttachment[];
  onAddAttachment: (att: ChatAttachment) => void;
  onRemoveAttachment: (id: string) => void;
  onSubmit: (overrideQuery?: string) => void;
  onClearInput: () => void;
  onClearHistory: () => void;
  isLoading: boolean;
  streamingMessageId: string | null;
  speech: SpeechController;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  onNavigateToRoom: (room: HospitalRoom) => void;
}

export function AiAssistantView({
  messages,
  inputValue,
  onInputChange,
  language,
  onLanguageChange,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  onSubmit,
  onClearInput,
  onClearHistory,
  isLoading,
  streamingMessageId,
  speech,
  autoSpeak,
  onToggleAutoSpeak,
  onNavigateToRoom,
}: AiAssistantViewProps) {
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const strings = UI_STRINGS[language];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  // Aggregate attachment history across conversation
  const uploadedFiles = messages.flatMap((m) =>
    (m.attachments ?? []).map((att, i) => ({
      key: `${m.id}-${i}`,
      name: att.name,
      mimeType: att.mimeType,
      sizeBytes: att.sizeBytes,
      timestamp: m.timestamp,
      previewUrl: att.previewUrl,
    }))
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start" data-lang={language}>
      {/* Main Conversation Stream */}
      <div className="xl:col-span-8 flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 bg-slate-50/60">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Multilingual AI Healthcare Assistant
            </h2>
            <p className="text-xs text-slate-500">
              Educational answers in English, Telugu, Hindi, Tamil & Kannada
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleAutoSpeak}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoSpeak
                  ? 'border-teal-300 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
              }`}
            >
              {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {strings.autoSpeakLabel}
            </button>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  speech.stop();
                  onClearHistory();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
          </div>
        </div>

        {/* Messages Feed */}
        <div className="min-h-[380px] max-h-[560px] overflow-y-auto p-5 space-y-4 bg-slate-50/40">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center max-w-lg mx-auto">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 border border-sky-100 text-sky-600">
                <MessageSquarePlus className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Start a multilingual health education chat
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Ask questions in English, తెలుగు, हिन्दी, தமிழ், or ಕನ್ನಡ. Switch languages anytime without losing your conversation.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {strings.samplePrompts.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => onSubmit(sample.query)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 transition-colors cursor-pointer"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-sky-600 px-4 py-3 text-sm text-white space-y-2">
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {msg.attachments.map((att, i) => (
                          <div
                            key={i}
                            className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-2 py-1 text-xs text-white"
                          >
                            {att.previewUrl ? (
                              <img
                                src={att.previewUrl}
                                alt={att.name}
                                className="h-5 w-5 rounded object-cover"
                              />
                            ) : (
                              <FileText className="h-3.5 w-3.5" />
                            )}
                            <span className="truncate max-w-[140px]">{att.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    <p className="text-[11px] text-sky-100 text-right tabular-nums">{msg.timestamp}</p>
                  </div>
                </div>
              ) : (
                <AiResponseCard
                  key={msg.id}
                  message={msg}
                  speech={speech}
                  isStreaming={isLoading && streamingMessageId === msg.id}
                  onNavigateToRoom={onNavigateToRoom}
                />
              )
            )
          )}
          <div ref={scrollEndRef} />
        </div>

        {/* Sticky Composer */}
        <div className="border-t border-slate-100 bg-white p-4">
          <AiSearchBar
            value={inputValue}
            onChange={onInputChange}
            language={language}
            onLanguageChange={onLanguageChange}
            attachments={attachments}
            onAddAttachment={onAddAttachment}
            onRemoveAttachment={onRemoveAttachment}
            onSubmit={() => onSubmit()}
            onClear={onClearInput}
            isLoading={isLoading}
            variant="compact"
          />
        </div>
      </div>

      {/* Right Sidebar: Safety + File Attachment Manager */}
      <div className="xl:col-span-4 space-y-4">
        <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-sky-900">
            <Info className="h-4 w-4 text-sky-600 shrink-0" />
            <span>Safety & Scope Notice</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-700">
            {strings.safetyNotice}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              File Attachment Manager
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {uploadedFiles.length} {uploadedFiles.length === 1 ? 'file' : 'files'}
            </span>
          </div>
          {uploadedFiles.length === 0 ? (
            <p className="text-xs leading-relaxed text-slate-500 py-3">
              Uploaded demo images, PDFs, and text notes from this session will appear here. Files are processed strictly in memory and never exposed in browser keys.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {uploadedFiles.map((file) => (
                <li key={file.key} className="flex items-center gap-3 py-2.5">
                  {file.previewUrl ? (
                    <img
                      src={file.previewUrl}
                      alt={file.name}
                      className="h-9 w-9 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-sky-600 shrink-0">
                      <FileText className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-800">{file.name}</p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {formatBytes(file.sizeBytes)} · {file.timestamp}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
