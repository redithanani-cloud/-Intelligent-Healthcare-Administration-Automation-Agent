import { useState } from 'react';
import { ArrowRight, PlayCircle, ShieldAlert, Volume2, VolumeX } from 'lucide-react';
import type {
  ChatAttachment,
  ChatMessage,
  HospitalRoom,
  LanguageCode,
  NavSection,
  RoomId,
} from '../types.ts';
import type { SpeechController } from '../hooks/useSpeechSynthesis.ts';
import { HERO_HOSPITAL_IMAGE, HOSPITAL_ROOMS } from '../data/demoData.ts';
import { UI_STRINGS } from '../utils/i18n.ts';
import { AiSearchBar } from './AiSearchBar.tsx';
import { AiResponseCard } from './AiResponseCard.tsx';
import { VirtualHospital } from './VirtualHospital.tsx';
import { MedicalIllustration } from './MedicalIllustration.tsx';

interface HomeViewProps {
  inputValue: string;
  onInputChange: (val: string) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  attachments: ChatAttachment[];
  onAddAttachment: (att: ChatAttachment) => void;
  onRemoveAttachment: (id: string) => void;
  onSubmitSearch: (overrideQuery?: string) => void;
  onClearSearch: () => void;
  isLoading: boolean;
  latestAssistantMessage: ChatMessage | null;
  streamingMessageId: string | null;
  speech: SpeechController;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  selectedRoomId: RoomId;
  navigationToken: number;
  onSelectRoom: (roomId: RoomId) => void;
  onAskAboutRoom: (room: HospitalRoom) => void;
  onBookRoom: (room: HospitalRoom) => void;
  onNavigate: (section: NavSection) => void;
  onReplayIntro: () => void;
}

export function HomeView({
  inputValue,
  onInputChange,
  language,
  onLanguageChange,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  onSubmitSearch,
  onClearSearch,
  isLoading,
  latestAssistantMessage,
  streamingMessageId,
  speech,
  autoSpeak,
  onToggleAutoSpeak,
  selectedRoomId,
  navigationToken,
  onSelectRoom,
  onAskAboutRoom,
  onBookRoom,
  onNavigate,
  onReplayIntro,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const strings = UI_STRINGS[language];
  const illustratedRooms = HOSPITAL_ROOMS.filter((r) => Boolean(r.imageUrl));

  const scrollToHospital = (room?: HospitalRoom) => {
    if (room) onSelectRoom(room.id);
    const el = document.getElementById('virtual-hospital-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-8" data-lang={language}>
      {/* Hero Banner with Futuristic Hospital Building */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div>
            <p className="text-xs font-medium text-teal-700">
              Medi Adim ai · Intelligent Healthcare Administrative Automation Agent
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.15] [text-wrap:balance]">
              Modern hospital coordination guided by multilingual AI
            </h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-slate-600">
              Explore 10 interactive consultation wings with MediBot, ask general health education questions in five languages, listen with browser voice playback, and manage fictional clinic records cleanly.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToHospital()}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Explore Virtual Hospital
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Open Admin Dashboard
            </button>
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <PlayCircle className="h-4 w-4" />
              Replay Intro
            </button>
          </div>
        </div>

        {/* Futuristic Hospital Architecture Photo */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-slate-200 bg-sky-950 min-h-[240px]">
          {!heroImgFailed ? (
            <img
              src={HERO_HOSPITAL_IMAGE}
              alt="Modern futuristic hospital campus with curved white concrete and glass atrium"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-700 to-teal-700 p-8 text-center text-white">
              <div>
                <p className="font-display text-xl font-bold">Medi Adim ai Campus</p>
                <p className="mt-1 text-sm text-sky-100">Virtual Hospital Demonstration</p>
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-5">
            <p className="font-display text-sm font-semibold text-white">
              Medi Adim ai Virtual Campus
            </p>
            <p className="text-xs text-sky-100/90">
              10 interactive wings · 5 supported languages · Demonstration data only
            </p>
          </div>
        </div>
      </section>

      {/* Large Multilingual AI Search Bar */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Multilingual AI Healthcare Search
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Type, speak, or attach an image/PDF. MediBot will highlight and walk to the related consultation room.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleAutoSpeak}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              autoSpeak
                ? 'border-teal-300 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
            }`}
          >
            {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {strings.autoSpeakLabel}
          </button>
        </div>

        <AiSearchBar
          value={inputValue}
          onChange={onInputChange}
          language={language}
          onLanguageChange={onLanguageChange}
          attachments={attachments}
          onAddAttachment={onAddAttachment}
          onRemoveAttachment={onRemoveAttachment}
          onSubmit={() => onSubmitSearch()}
          onClear={onClearSearch}
          isLoading={isLoading}
          variant="hero"
          showSamplePrompts
          onSamplePromptClick={(q) => onSubmitSearch(q)}
        />

        {/* Immediate Streaming Answer Card on Homepage */}
        {latestAssistantMessage && (
          <AiResponseCard
            message={latestAssistantMessage}
            speech={speech}
            isStreaming={isLoading && streamingMessageId === latestAssistantMessage.id}
            onNavigateToRoom={(room) => scrollToHospital(room)}
          />
        )}

        {/* Visible Safety Bar */}
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
          <ShieldAlert className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
          <span>{strings.safetyNotice}</span>
        </div>
      </section>

      {/* Interactive 3D-Style Virtual Hospital & Animated Robot Mascot */}
      <div id="virtual-hospital-section" className="scroll-mt-20">
        <VirtualHospital
          selectedRoomId={selectedRoomId}
          navigationToken={navigationToken}
          onSelectRoom={onSelectRoom}
          onAskAboutRoom={onAskAboutRoom}
          onBookRoom={onBookRoom}
        />
      </div>

      {/* Educational Medical Illustrations Library */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Educational Medical Illustrations
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Scientific reference diagrams for general health learning. Never used as proof of a patient&apos;s condition.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer whitespace-nowrap"
          >
            Open Full AI Assistant
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {illustratedRooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => scrollToHospital(room)}
              className="group text-left rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-sky-300 cursor-pointer flex flex-col gap-3"
            >
              <MedicalIllustration
                roomId={room.id}
                imageUrl={room.imageUrl}
                alt={room.imageCaption ?? `${room.name} illustration`}
                className="h-32 w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <div>
                <p className="text-[11px] font-mono text-sky-700">{room.code}</p>
                <h3 className="mt-0.5 font-display text-sm font-semibold text-slate-900">
                  {room.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 line-clamp-2">
                  {room.imageCaption}
                </p>
                <p className="mt-2 text-[10px] text-slate-400">
                  Source: Medi Adim ai Library
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
