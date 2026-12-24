import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bot,
  CalendarDays,
  CreditCard,
  Home,
  LayoutDashboard,
  Menu,
  Settings,
  Stethoscope,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import type {
  ActivityLog,
  AppSettings,
  AppointmentRecord,
  ChatAttachment,
  ChatMessage,
  DoctorRecord,
  HospitalRoom,
  InvoiceRecord,
  LanguageCode,
  NavSection,
  PatientRecord,
  RoomId,
  StaffRecord,
} from './types.ts';
import {
  INITIAL_ACTIVITIES,
  INITIAL_APPOINTMENTS,
  INITIAL_DOCTORS,
  INITIAL_INVOICES,
  INITIAL_PATIENTS,
  INITIAL_STAFF,
} from './data/demoData.ts';
import { LANGUAGE_MAP, detectRoomFromQuery } from './utils/i18n.ts';
import { streamAiQuery } from './utils/aiClient.ts';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis.ts';
import { OpeningIntro } from './components/OpeningIntro.tsx';
import { HomeView } from './components/HomeView.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import {
  AppointmentManagementView,
  BillingManagementView,
  DoctorManagementView,
  PatientManagementView,
  StaffManagementView,
} from './components/ManagementViews.tsx';
import { AiAssistantView } from './components/AiAssistantView.tsx';
import { ReportsView, SettingsView } from './components/ReportsSettingsViews.tsx';

const STORAGE_KEY = 'medi_adim_ai_workspace_v1';

const DEFAULT_SETTINGS: AppSettings = {
  defaultLanguage: 'en',
  autoSpeak: false,
  speechRate: 1.0,
  enableCache: true,
  showIntroOnLoad: true,
};

interface PersistedWorkspace {
  patients: PatientRecord[];
  appointments: AppointmentRecord[];
  doctors: DoctorRecord[];
  invoices: InvoiceRecord[];
  staff: StaffRecord[];
  activities: ActivityLog[];
  messages: ChatMessage[];
  settings: AppSettings;
}

function loadWorkspace(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        patients: INITIAL_PATIENTS,
        appointments: INITIAL_APPOINTMENTS,
        doctors: INITIAL_DOCTORS,
        invoices: INITIAL_INVOICES,
        staff: INITIAL_STAFF,
        activities: INITIAL_ACTIVITIES,
        messages: [],
        settings: DEFAULT_SETTINGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    return {
      patients: Array.isArray(parsed.patients) ? parsed.patients : INITIAL_PATIENTS,
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : INITIAL_APPOINTMENTS,
      doctors: Array.isArray(parsed.doctors) ? parsed.doctors : INITIAL_DOCTORS,
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : INITIAL_INVOICES,
      staff: Array.isArray(parsed.staff) ? parsed.staff : INITIAL_STAFF,
      activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return {
      patients: INITIAL_PATIENTS,
      appointments: INITIAL_APPOINTMENTS,
      doctors: INITIAL_DOCTORS,
      invoices: INITIAL_INVOICES,
      staff: INITIAL_STAFF,
      activities: INITIAL_ACTIVITIES,
      messages: [],
      settings: DEFAULT_SETTINGS,
    };
  }
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home & Virtual Hospital', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'patients', label: 'Patient Management', icon: Users },
  { id: 'appointments', label: 'Appointment Management', icon: CalendarDays },
  { id: 'doctors', label: 'Doctor Management', icon: Stethoscope },
  { id: 'billing', label: 'Billing Management', icon: CreditCard },
  { id: 'staff', label: 'Staff Management', icon: UserCog },
  { id: 'assistant', label: 'AI Assistant', icon: Bot },
  { id: 'reports', label: 'Reports and Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const initialRef = useRef<PersistedWorkspace | null>(null);
  if (!initialRef.current) {
    initialRef.current = loadWorkspace();
  }
  const initial = initialRef.current;

  const [showIntro, setShowIntro] = useState<boolean>(initial.settings.showIntroOnLoad);
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Domain states
  const [patients, setPatients] = useState<PatientRecord[]>(initial.patients);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(initial.appointments);
  const [doctors, setDoctors] = useState<DoctorRecord[]>(initial.doctors);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(initial.invoices);
  const [staff, setStaff] = useState<StaffRecord[]>(initial.staff);
  const [activities, setActivities] = useState<ActivityLog[]>(initial.activities);
  const [messages, setMessages] = useState<ChatMessage[]>(initial.messages);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);

  // AI search / chat state (shared seamlessly across Home & AI Assistant)
  const [language, setLanguage] = useState<LanguageCode>(initial.settings.defaultLanguage);
  const [inputValue, setInputValue] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Virtual hospital robot navigation state
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>('general-medicine');
  const [navigationToken, setNavigationToken] = useState(0);
  const [prefillBookingRoom, setPrefillBookingRoom] = useState<RoomId | null>(null);

  // Voice playback hook
  const speech = useSpeechSynthesis(settings.speechRate);

  // Persist workspace safely (strip large base64 data from stored messages)
  useEffect(() => {
    try {
      const sanitizedMessages = messages.slice(-30).map((m) => ({
        ...m,
        attachments: m.attachments?.map((a) => ({
          name: a.name,
          mimeType: a.mimeType,
          sizeBytes: a.sizeBytes,
        })),
      }));
      const payload: PersistedWorkspace = {
        patients,
        appointments,
        doctors,
        invoices,
        staff,
        activities: activities.slice(0, 20),
        messages: sanitizedMessages,
        settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [patients, appointments, doctors, invoices, staff, activities, messages, settings]);

  const addActivity = (title: string, department: string, category: ActivityLog['category']) => {
    setActivities((prev) => [
      {
        id: `AC-${Date.now()}`,
        title,
        department,
        category,
        time: 'Just now',
      },
      ...prev.slice(0, 19),
    ]);
  };

  // Stop speech whenever switching sections
  const handleNavigate = (section: NavSection) => {
    speech.stop();
    setActiveNav(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGuideRobotToRoom = (roomId: RoomId) => {
    setSelectedRoomId(roomId);
    setNavigationToken((n) => n + 1);
  };

  const handleOpenRoomOnHome = (roomId: RoomId) => {
    handleNavigate('home');
    handleGuideRobotToRoom(roomId);
    window.setTimeout(() => {
      document.getElementById('virtual-hospital-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const handleAiSubmit = async (overrideQuery?: string) => {
    const queryText = (overrideQuery ?? inputValue).trim();
    const currentAttachments = overrideQuery ? [] : attachments;
    if (!queryText && currentAttachments.length === 0) return;

    // Stop previous audio & cancel previous stream
    speech.stop();
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Immediate client-side room navigation preview
    const predictedRoom = detectRoomFromQuery(queryText);
    handleGuideRobotToRoom(predictedRoom);

    const timestamp = nowTimeLabel();
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: queryText || 'Please explain the attached file in simple educational terms.',
      language,
      timestamp,
      attachments: currentAttachments.map((a) => ({
        name: a.name,
        mimeType: a.mimeType,
        sizeBytes: a.sizeBytes,
        previewUrl: a.previewUrl,
      })),
    };

    const assistantId = `ast-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      language,
      timestamp,
      roomId: predictedRoom,
    };

    const historyForRequest = messages
      .filter((m) => !m.error && m.content.trim().length > 0)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    if (!overrideQuery) {
      setInputValue('');
      setAttachments([]);
    }
    setIsAiLoading(true);
    setStreamingMessageId(assistantId);

    let accumulated = '';
    let finalLang = language;

    await streamAiQuery(
      {
        message: queryText,
        language,
        attachments: currentAttachments,
        history: historyForRequest,
        useCache: settings.enableCache,
        signal: controller.signal,
      },
      {
        onMeta: ({ roomId, isEmergency, cached }) => {
          if (roomId && roomId !== predictedRoom) {
            handleGuideRobotToRoom(roomId);
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, roomId, isEmergency, cached } : m
            )
          );
        },
        onRoute: (roomId) => {
          handleGuideRobotToRoom(roomId);
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, roomId } : m))
          );
        },
        onDelta: (delta) => {
          accumulated += delta;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + delta } : m
            )
          );
        },
        onDone: ({ roomId, cached }) => {
          setIsAiLoading(false);
          setStreamingMessageId(null);
          addActivity(
            `Multilingual AI query routed to ${roomId.replace('-', ' ')}`,
            LANGUAGE_MAP.get(finalLang)?.name ?? 'English',
            'AI Query'
          );
          if (cached) {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, cached: true } : m))
            );
          }
          if (settings.autoSpeak && accumulated.trim()) {
            speech.speak(assistantId, accumulated, finalLang);
          }
        },
        onError: (errMsg) => {
          setIsAiLoading(false);
          setStreamingMessageId(null);
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, error: errMsg } : m))
          );
        },
      }
    );
  };

  const handleAskAboutRoom = (room: HospitalRoom) => {
    const prompt = `Give a simple educational overview of what ${room.name} (${room.code}) covers, with an everyday example and tips for preparing for a doctor visit.`;
    handleNavigate('assistant');
    void handleAiSubmit(prompt);
  };

  const handleBookRoom = (room: HospitalRoom) => {
    setPrefillBookingRoom(room.id);
    handleNavigate('appointments');
  };

  const handleClearHistory = () => {
    speech.stop();
    setMessages([]);
  };

  const handleResetDemoData = () => {
    setPatients(INITIAL_PATIENTS);
    setAppointments(INITIAL_APPOINTMENTS);
    setDoctors(INITIAL_DOCTORS);
    setInvoices(INITIAL_INVOICES);
    setStaff(INITIAL_STAFF);
    setActivities(INITIAL_ACTIVITIES);
    setMessages([]);
  };

  const latestAssistantMessage =
    [...messages].reverse().find((m) => m.role === 'assistant') ?? null;
  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeNav) ?? NAV_ITEMS[0];
  const activeLangMeta = LANGUAGE_MAP.get(language);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Opening Futuristic Intro */}
      {showIntro && <OpeningIntro onComplete={() => setShowIntro(false)} />}

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5 shrink-0">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-teal-500 text-white shrink-0">
              <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
                <rect x="13" y="5" width="6" height="22" rx="1.5" fill="currentColor" />
                <rect x="5" y="13" width="22" height="6" rx="1.5" fill="currentColor" />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="font-display text-base font-bold tracking-tight text-slate-900 block">
                Medi Adim <span className="text-teal-600">ai</span>
              </span>
              <span className="text-[11px] text-slate-500 block">Admin Demo Portal</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer text-left ${
                  isActive
                    ? 'bg-sky-50 text-sky-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-sky-600' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quiet Footer Note */}
        <div className="border-t border-slate-100 p-4 text-[11px] leading-relaxed text-slate-500">
          Fictional data for college project demonstration. Not for real medical diagnosis.
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Clean Single-Row Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden shrink-0 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">Medi Adim ai</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <h2 className="font-display font-semibold text-slate-900 truncate">
                {activeNavMeta.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
              AI Language: {activeLangMeta?.nativeName ?? 'English'}
            </span>
            <button
              type="button"
              onClick={() => handleNavigate(activeNav === 'assistant' ? 'home' : 'assistant')}
              className="rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeNav === 'assistant' ? 'Virtual Hospital' : 'Ask AI'}
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto">
          {activeNav === 'home' && (
            <HomeView
              inputValue={inputValue}
              onInputChange={setInputValue}
              language={language}
              onLanguageChange={setLanguage}
              attachments={attachments}
              onAddAttachment={(att) => setAttachments((prev) => [...prev, att])}
              onRemoveAttachment={(id) => setAttachments((prev) => prev.filter((a) => a.id !== id))}
              onSubmitSearch={handleAiSubmit}
              onClearSearch={() => {
                setInputValue('');
                setAttachments([]);
              }}
              isLoading={isAiLoading}
              latestAssistantMessage={latestAssistantMessage}
              streamingMessageId={streamingMessageId}
              speech={speech}
              autoSpeak={settings.autoSpeak}
              onToggleAutoSpeak={() =>
                setSettings((prev) => ({ ...prev, autoSpeak: !prev.autoSpeak }))
              }
              selectedRoomId={selectedRoomId}
              navigationToken={navigationToken}
              onSelectRoom={handleGuideRobotToRoom}
              onAskAboutRoom={handleAskAboutRoom}
              onBookRoom={handleBookRoom}
              onNavigate={handleNavigate}
              onReplayIntro={() => setShowIntro(true)}
            />
          )}

          {activeNav === 'dashboard' && (
            <DashboardView
              patients={patients}
              appointments={appointments}
              doctors={doctors}
              invoices={invoices}
              activities={activities}
              onNavigate={handleNavigate}
              onOpenVirtualRoom={handleOpenRoomOnHome}
            />
          )}

          {activeNav === 'patients' && (
            <PatientManagementView
              patients={patients}
              onAddPatient={(p) => {
                const newId = `PT-${1050 + patients.length}`;
                setPatients((prev) => [{ ...p, id: newId }, ...prev]);
                addActivity(`Added fictional patient ${p.name} (${newId})`, p.department, 'Registration');
              }}
              onUpdateStatus={(id, status) => {
                setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
              }}
              onDeletePatient={(id) => {
                setPatients((prev) => prev.filter((p) => p.id !== id));
              }}
            />
          )}

          {activeNav === 'appointments' && (
            <AppointmentManagementView
              appointments={appointments}
              doctors={doctors}
              prefillRoomId={prefillBookingRoom}
              onClearPrefillRoom={() => setPrefillBookingRoom(null)}
              onAddAppointment={(a) => {
                const newId = `AP-${310 + appointments.length}`;
                setAppointments((prev) => [{ ...a, id: newId }, ...prev]);
                addActivity(`Scheduled demo visit for ${a.patientName} (${a.time})`, a.department, 'Appointment');
              }}
              onUpdateStatus={(id, status) => {
                setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
              }}
              onDeleteAppointment={(id) => {
                setAppointments((prev) => prev.filter((a) => a.id !== id));
              }}
            />
          )}

          {activeNav === 'doctors' && (
            <DoctorManagementView
              doctors={doctors}
              onCycleAvailability={(id) => {
                const order: DoctorRecord['availability'][] = ['Available', 'In Consultation', 'Off Duty'];
                setDoctors((prev) =>
                  prev.map((d) => {
                    if (d.id !== id) return d;
                    const next = order[(order.indexOf(d.availability) + 1) % order.length];
                    addActivity(`${d.name} status updated to ${next}`, d.specialty, 'Schedule');
                    return { ...d, availability: next };
                  })
                );
              }}
              onLocateRoom={handleOpenRoomOnHome}
            />
          )}

          {activeNav === 'billing' && (
            <BillingManagementView
              invoices={invoices}
              onAddInvoice={(inv) => {
                const newId = `INV-${890 + invoices.length}`;
                setInvoices((prev) => [{ ...inv, id: newId }, ...prev]);
                addActivity(`Created demo invoice ${newId} for ${inv.patientName}`, 'Billing', 'Billing');
              }}
              onMarkPaid={(id) => {
                setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Paid' } : i)));
                addActivity(`Marked invoice ${id} as paid`, 'Billing', 'Billing');
              }}
            />
          )}

          {activeNav === 'staff' && (
            <StaffManagementView
              staff={staff}
              onAddStaff={(s) => {
                const newId = `ST-${210 + staff.length}`;
                setStaff((prev) => [{ ...s, id: newId }, ...prev]);
                addActivity(`Added demo staff member ${s.name}`, s.department, 'Schedule');
              }}
              onToggleShiftStatus={(id) => {
                const order: StaffRecord['status'][] = ['On Duty', 'Break', 'Off Shift'];
                setStaff((prev) =>
                  prev.map((m) =>
                    m.id === id
                      ? { ...m, status: order[(order.indexOf(m.status) + 1) % order.length] }
                      : m
                  )
                );
              }}
            />
          )}

          {activeNav === 'assistant' && (
            <AiAssistantView
              messages={messages}
              inputValue={inputValue}
              onInputChange={setInputValue}
              language={language}
              onLanguageChange={setLanguage}
              attachments={attachments}
              onAddAttachment={(att) => setAttachments((prev) => [...prev, att])}
              onRemoveAttachment={(id) => setAttachments((prev) => prev.filter((a) => a.id !== id))}
              onSubmit={handleAiSubmit}
              onClearInput={() => {
                setInputValue('');
                setAttachments([]);
              }}
              onClearHistory={handleClearHistory}
              isLoading={isAiLoading}
              streamingMessageId={streamingMessageId}
              speech={speech}
              autoSpeak={settings.autoSpeak}
              onToggleAutoSpeak={() =>
                setSettings((prev) => ({ ...prev, autoSpeak: !prev.autoSpeak }))
              }
              onNavigateToRoom={(room) => handleOpenRoomOnHome(room.id)}
            />
          )}

          {activeNav === 'reports' && (
            <ReportsView
              patients={patients}
              appointments={appointments}
              invoices={invoices}
              messages={messages}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
              onReplayIntro={() => setShowIntro(true)}
              onClearHistory={handleClearHistory}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
