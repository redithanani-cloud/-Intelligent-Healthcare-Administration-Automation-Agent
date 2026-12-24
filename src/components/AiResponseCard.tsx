import { AlertTriangle, Building2, Pause, Play, Square, Volume2 } from 'lucide-react';
import type { ChatMessage, HospitalRoom, LanguageCode } from '../types.ts';
import type { SpeechController } from '../hooks/useSpeechSynthesis.ts';
import { LANGUAGE_MAP, UI_STRINGS } from '../utils/i18n.ts';
import { ROOM_MAP } from '../data/demoData.ts';

interface AiResponseCardProps {
  message: ChatMessage;
  speech: SpeechController;
  isStreaming?: boolean;
  onNavigateToRoom?: (room: HospitalRoom) => void;
  compact?: boolean;
}

function renderFormattedText(
  text: string,
  highlightActive: boolean,
  spokenCharIndex: number
) {
  const lines = text.split('\n');
  let charCursor = 0;

  return lines.map((line, idx) => {
    const trimmed = line.trim();
    const isBullet = /^[-•*]\s+/.test(trimmed);
    const cleanLine = isBullet ? trimmed.replace(/^[-•*]\s+/, '') : trimmed;
    const lineStart = charCursor;
    const lineEnd = lineStart + cleanLine.length + 1;
    charCursor = lineEnd;

    if (!cleanLine) {
      return <div key={idx} className="h-2" />;
    }

    const isSpokenLine =
      highlightActive &&
      spokenCharIndex >= 0 &&
      spokenCharIndex >= lineStart &&
      spokenCharIndex < lineEnd + 8;

    const boldSegments = cleanLine.split(/(\*\*[^*]+\*\*)/g);
    const renderedContent = boldSegments.map((seg, sIdx) => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return (
          <strong key={sIdx} className="font-semibold text-slate-900">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return <span key={sIdx}>{seg}</span>;
    });

    const lineClass = isSpokenLine
      ? 'rounded bg-teal-50 px-1.5 py-0.5 text-slate-900 ring-1 ring-teal-200 transition-colors'
      : 'transition-colors';

    if (isBullet) {
      return (
        <div key={idx} className={`flex items-start gap-2 text-sm leading-relaxed text-slate-700 ${lineClass}`}>
          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-500 shrink-0" aria-hidden="true" />
          <span>{renderedContent}</span>
        </div>
      );
    }

    return (
      <p key={idx} className={`text-sm leading-relaxed text-slate-700 ${lineClass}`}>
        {renderedContent}
      </p>
    );
  });
}

export function AiResponseCard({
  message,
  speech,
  isStreaming = false,
  onNavigateToRoom,
  compact = false,
}: AiResponseCardProps) {
  const strings = UI_STRINGS[message.language as LanguageCode] ?? UI_STRINGS.en;
  const langInfo = LANGUAGE_MAP.get(message.language);
  const room = message.roomId ? ROOM_MAP.get(message.roomId) : undefined;
  const isThisSpeaking = speech.activeMessageId === message.id && speech.status === 'speaking';
  const isThisPaused = speech.activeMessageId === message.id && speech.status === 'paused';

  return (
    <div
      data-lang={message.language}
      className={`rounded-2xl border bg-white ${
        message.isEmergency
          ? 'border-red-200'
          : 'border-slate-200'
      } ${compact ? 'p-4' : 'p-5'} space-y-3`}
    >
      {/* Emergency Banner when applicable */}
      {message.isEmergency && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-800">
          <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{strings.emergencyBanner}</span>
        </div>
      )}

      {/* Quiet metadata header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-sky-700">Medi Adim ai</span>
          <span aria-hidden="true">·</span>
          <span>{langInfo?.name ?? 'English'}</span>
          {message.cached && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-teal-700">Cached educational answer</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{message.timestamp}</span>
        </div>

        {/* Voice Playback Controls */}
        {!message.error && message.content && !isStreaming && (
          <div className="flex flex-wrap items-center gap-1.5">
            {!isThisSpeaking && !isThisPaused && (
              <button
                type="button"
                onClick={() => speech.speak(message.id, message.content, message.language)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {strings.speakLabel}
              </button>
            )}

            {isThisSpeaking && (
              <button
                type="button"
                onClick={speech.pause}
                className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5" />
                {strings.pauseLabel}
              </button>
            )}

            {isThisPaused && (
              <button
                type="button"
                onClick={speech.resume}
                className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 hover:bg-teal-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                {strings.resumeLabel}
              </button>
            )}

            {(isThisSpeaking || isThisPaused) && (
              <button
                type="button"
                onClick={speech.stop}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" />
                {strings.stopLabel}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Answer body or error state */}
      {message.error ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {message.error}
        </div>
      ) : isStreaming && !message.content ? (
        <div className="space-y-2 py-2" aria-label="Generating AI response">
          <div className="h-3.5 w-3/4 rounded bg-slate-100 animate-pulse" />
          <div className="h-3.5 w-full rounded bg-slate-100 animate-pulse" />
          <div className="h-3.5 w-5/6 rounded bg-slate-100 animate-pulse" />
        </div>
      ) : (
        <div className="space-y-1.5">
          {renderFormattedText(
            message.content,
            isThisSpeaking || isThisPaused,
            speech.spokenCharIndex
          )}
          {isStreaming && (
            <span className="inline-block h-4 w-1.5 rounded-sm bg-sky-500 animate-pulse align-middle ml-1" />
          )}
        </div>
      )}

      {/* Room Navigation Link + Voice Notice + Safety Disclaimer */}
      <div className="flex flex-col gap-2 border-t border-slate-100 pt-2.5">
        {speech.activeMessageId === message.id && speech.voiceNotice && (
          <p className="text-[11px] text-amber-700">
            {strings.voiceUnsupported}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-slate-500">
            {strings.aiDisclaimerShort}
          </p>
          {room && onNavigateToRoom && (
            <button
              type="button"
              onClick={() => onNavigateToRoom(room)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                room.isEmergency
                  ? 'bg-red-50 text-red-700 hover:bg-red-100'
                  : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              Guide MediBot to {room.name} ({room.code})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
