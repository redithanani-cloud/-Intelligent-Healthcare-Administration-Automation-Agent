import { useRef, useState } from 'react';
import {
  FileText,
  Globe,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  Paperclip,
  Search,
  Send,
  X,
} from 'lucide-react';
import type { ChatAttachment, LanguageCode } from '../types.ts';
import { LANGUAGES, LANGUAGE_MAP, UI_STRINGS } from '../utils/i18n.ts';
import { formatBytes, readFileAsAttachment } from '../utils/aiClient.ts';

interface AiSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  attachments: ChatAttachment[];
  onAddAttachment: (att: ChatAttachment) => void;
  onRemoveAttachment: (id: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  isLoading: boolean;
  variant?: 'hero' | 'compact';
  showSamplePrompts?: boolean;
  onSamplePromptClick?: (query: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function AiSearchBar({
  value,
  onChange,
  language,
  onLanguageChange,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  onSubmit,
  onClear,
  isLoading,
  variant = 'hero',
  showSamplePrompts = false,
  onSamplePromptClick,
}: AiSearchBarProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [inputNotice, setInputNotice] = useState<string | null>(null);

  const strings = UI_STRINGS[language];
  const currentLang = LANGUAGE_MAP.get(language) ?? LANGUAGES[0];

  const handleFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setInputNotice(null);
    if (attachments.length >= 3) {
      setInputNotice('You can attach up to 3 files per message.');
      return;
    }
    const file = files[0];
    const result = await readFileAsAttachment(file);
    if (result.error) {
      setInputNotice(result.error);
      return;
    }
    if (result.attachment) {
      onAddAttachment(result.attachment);
    }
  };

  const toggleVoiceInput = () => {
    setInputNotice(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setInputNotice('Voice input is not supported in this browser. Try Chrome or Edge, or type your question.');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = currentLang.speechLocale;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event: SpeechRecognitionEventLike) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          onChange(value ? `${value} ${transcript}` : transcript);
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setInputNotice('Microphone input could not be captured. Check browser permissions.');
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
      setInputNotice('Unable to start microphone input.');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && (value.trim() || attachments.length > 0)) {
        onSubmit();
      }
    }
  };

  return (
    <div className="w-full" data-lang={language}>
      <div
        className={`rounded-2xl border bg-white transition-shadow ${
          variant === 'hero'
            ? 'border-sky-200/90 shadow-lg shadow-sky-900/5 p-3 sm:p-4 focus-within:border-sky-500 focus-within:ring-4 focus-within:ring-sky-500/10'
            : 'border-slate-200 p-2.5 sm:p-3 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/10'
        }`}
      >
        {/* Top Row: Five-Language Selector + Clear Action */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 shrink-0">
              <Globe className="h-3.5 w-3.5 text-teal-600" />
              Language
            </span>
            <div
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-0.5"
              role="group"
              aria-label="Select AI response language"
            >
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === lang.code
                      ? 'bg-white text-sky-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title={`${lang.name} (${lang.nativeName})`}
                >
                  {lang.nativeName}
                </button>
              ))}
            </div>
          </div>

          {(value.trim() || attachments.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setInputNotice(null);
                onClear();
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        {/* Attachment Preview Strip */}
        {attachments.length > 0 && (
          <div className="mb-2.5 flex flex-wrap gap-2">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-2 rounded-lg border border-sky-100 bg-sky-50/70 px-2.5 py-1.5 text-xs text-slate-700 max-w-full"
              >
                {att.previewUrl ? (
                  <img
                    src={att.previewUrl}
                    alt={att.name}
                    className="h-7 w-7 rounded object-cover border border-white shrink-0"
                  />
                ) : (
                  <FileText className="h-4 w-4 text-sky-600 shrink-0" />
                )}
                <span className="truncate max-w-[160px] font-medium">{att.name}</span>
                <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                  {formatBytes(att.sizeBytes)}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveAttachment(att.id)}
                  className="rounded p-0.5 text-slate-400 hover:bg-white hover:text-red-600 cursor-pointer"
                  aria-label={`Remove ${att.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Main Input Row */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2.5 min-w-0">
            <Search className="h-5 w-5 text-sky-600 shrink-0 hidden sm:block" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={strings.searchPlaceholder}
              aria-label="Ask Medi Adim ai"
              className="w-full min-w-0 bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none py-1.5"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleVoiceInput}
                title={isListening ? 'Stop voice input' : `Voice input (${currentLang.name})`}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                  isListening
                    ? 'border-red-300 bg-red-50 text-red-600'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                title="Upload image (educational context only)"
                aria-label="Upload image"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
              >
                <ImageIcon className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                title="Upload PDF or text document"
                aria-label="Upload PDF or document"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
              >
                <Paperclip className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={isLoading || (!value.trim() && attachments.length === 0)}
              onClick={onSubmit}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-sky-600 px-4 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{strings.searchButton}</span>
            </button>
          </div>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            void handleFileChange(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={docInputRef}
          type="file"
          accept="application/pdf,text/plain,.pdf,.txt"
          className="hidden"
          onChange={(e) => {
            void handleFileChange(e.target.files);
            e.target.value = '';
          }}
        />

        {/* Listening or Upload Notice */}
        {(isListening || inputNotice) && (
          <div
            className={`mt-2.5 flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs ${
              isListening
                ? 'bg-red-50 text-red-700 border border-red-100'
                : 'bg-amber-50 text-amber-800 border border-amber-100'
            }`}
          >
            <span>
              {isListening
                ? `Listening in ${currentLang.name}... Speak clearly and click the microphone button again when finished.`
                : inputNotice}
            </span>
          </div>
        )}
      </div>

      {/* Privacy micro-note */}
      <p className="mt-2 px-1 text-[11px] text-slate-500">
        {strings.uploadPrivacy}
      </p>

      {/* Optional localized sample prompts */}
      {showSamplePrompts && onSamplePromptClick && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {strings.samplePrompts.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => onSamplePromptClick(sample.query)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 cursor-pointer whitespace-nowrap"
            >
              {sample.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
