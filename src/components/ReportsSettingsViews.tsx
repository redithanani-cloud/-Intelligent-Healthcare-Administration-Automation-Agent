import { useState } from 'react';
import { Download, RotateCcw, ShieldCheck, Trash2, Sparkles } from 'lucide-react';
import type {
  AppSettings,
  AppointmentRecord,
  ChatMessage,
  InvoiceRecord,
  LanguageCode,
  PatientRecord,
} from '../types.ts';
import { HOSPITAL_ROOMS, MONTHLY_TREND_DATA } from '../data/demoData.ts';
import { LANGUAGES } from '../utils/i18n.ts';
import { clearClientAiCache } from '../utils/aiClient.ts';

interface ReportsViewProps {
  patients: PatientRecord[];
  appointments: AppointmentRecord[];
  invoices: InvoiceRecord[];
  messages: ChatMessage[];
}

export function ReportsView({
  patients,
  appointments,
  invoices,
  messages,
}: ReportsViewProps) {
  const maxAppointments = Math.max(...MONTHLY_TREND_DATA.map((d) => d.appointments));
  const deptCounts = HOSPITAL_ROOMS.map((room) => ({
    name: room.id === 'emergency' ? 'Emergency' : room.name.replace(' Consultation', ''),
    patients: patients.filter((p) => p.roomId === room.id).length,
    appointments: appointments.filter((a) => a.roomId === room.id).length,
  }));
  const maxDeptLoad = Math.max(1, ...deptCounts.map((d) => d.patients + d.appointments));

  const langUsage = LANGUAGES.map((l) => ({
    label: l.name,
    count: messages.filter((m) => m.role === 'user' && m.language === l.code).length,
  }));

  const exportSummaryCsv = () => {
    const rows = [
      ['Department', 'Demo Patients', 'Demo Appointments'],
      ...deptCounts.map((d) => [d.name, String(d.patients), String(d.appointments)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medi-adim-department-report.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Reports & Administrative Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Synthesized demonstration metrics across patient flow, billing, and multilingual AI queries
          </p>
        </div>
        <button
          type="button"
          onClick={exportSummaryCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          Download Department CSV
        </button>
      </div>

      {/* Monthly Appointment Trend Bar Chart (clean SVG) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Monthly Appointment Volume (Demo)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">July – December 2026 trend</p>
          <div className="mt-6 flex items-end justify-between gap-3 h-48">
            {MONTHLY_TREND_DATA.map((item) => {
              const heightPct = Math.round((item.appointments / maxAppointments) * 100);
              return (
                <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-mono font-medium text-slate-700 tabular-nums">
                    {item.appointments}
                  </span>
                  <div className="w-full max-w-[48px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-sky-600 to-teal-400 transition-all duration-300"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{item.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              AI Assistant Language Usage
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Questions submitted in your current session
            </p>
            <div className="mt-4 space-y-3">
              {langUsage.map((l) => {
                const totalUserMsgs = Math.max(1, messages.filter((m) => m.role === 'user').length);
                const pct = Math.round((l.count / totalUserMsgs) * 100);
                return (
                  <div key={l.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{l.label}</span>
                      <span className="text-slate-500 tabular-nums">{l.count} queries</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Paid demo revenue</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              ₹{invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Department Workload Bars */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-display text-base font-semibold text-slate-900">
          Department Load Distribution
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 mb-5">
          Combined demo patients and scheduled appointments per room
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5">
          {deptCounts.map((d) => {
            const total = d.patients + d.appointments;
            const pct = Math.round((total / maxDeptLoad) * 100);
            return (
              <div key={d.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{d.name}</span>
                  <span className="text-slate-500 tabular-nums">
                    {d.patients} pts · {d.appointments} appts
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-600 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =========================== SETTINGS VIEW =========================== */
interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onReplayIntro: () => void;
  onClearHistory: () => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onReplayIntro,
  onClearHistory,
  onResetDemoData,
}: SettingsViewProps) {
  const [notice, setNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3200);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {notice && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-teal-800">
          {notice}
        </div>
      )}

      {/* Language & Speech Preferences */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Language & Voice Preferences
          </h2>
          <p className="text-xs text-slate-500">
            Configure defaults for multilingual AI responses and browser Text-to-Speech playback
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800">Default AI Language</p>
              <p className="text-xs text-slate-500">Used when starting new searches</p>
            </div>
            <select
              value={settings.defaultLanguage}
              onChange={(e) => {
                onUpdateSettings({ defaultLanguage: e.target.value as LanguageCode });
                flashNotice('Default language preference updated.');
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div>
              <p className="text-sm font-medium text-slate-800">Auto-speak AI Answers</p>
              <p className="text-xs text-slate-500">Automatically read new AI explanations aloud</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoSpeak}
              onClick={() => onUpdateSettings({ autoSpeak: !settings.autoSpeak })}
              className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                settings.autoSpeak ? 'bg-teal-600' : 'bg-slate-200'
              }`}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  settings.autoSpeak ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex flex-col gap-2 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-800">Voice Playback Speed</p>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                {settings.speechRate.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.4}
              step={0.1}
              value={settings.speechRate}
              onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
              className="w-full accent-sky-600"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div>
              <p className="text-sm font-medium text-slate-800">Cache Educational Answers</p>
              <p className="text-xs text-slate-500">Store safe, standalone educational responses locally for instant repeat lookup</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.enableCache}
              onClick={() => onUpdateSettings({ enableCache: !settings.enableCache })}
              className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                settings.enableCache ? 'bg-sky-600' : 'bg-slate-200'
              }`}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  settings.enableCache ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div>
              <p className="text-sm font-medium text-slate-800">Show Opening Animation on Startup</p>
              <p className="text-xs text-slate-500">Play the Medi Adim ai welcome sequence when loading the app</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showIntroOnLoad}
              onClick={() => onUpdateSettings({ showIntroOnLoad: !settings.showIntroOnLoad })}
              className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                settings.showIntroOnLoad ? 'bg-sky-600' : 'bg-slate-200'
              }`}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  settings.showIntroOnLoad ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Experience & Data Maintenance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Workspace Controls
        </h2>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-800 hover:bg-sky-100 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            Replay Opening Intro
          </button>

          <button
            type="button"
            onClick={() => {
              clearClientAiCache();
              flashNotice('Local AI educational response cache cleared.');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Clear AI Cache
          </button>

          <button
            type="button"
            onClick={() => {
              onClearHistory();
              flashNotice('AI conversation history cleared.');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Clear Chat History
          </button>

          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              flashNotice('Fictional demonstration records restored to defaults.');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </button>
        </div>
      </section>

      {/* Privacy & Security Statement */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          <span>Privacy, Safety & Demonstration Notice</span>
        </div>
        <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
          <li>- All patient, doctor, billing, and staff records in this application are completely fictional demonstration data.</li>
          <li>- AI requests are routed securely through the server endpoint; no API keys are exposed in frontend browser code.</li>
          <li>- Medi Adim ai does not diagnose conditions, prescribe medicines, or invent dosages. Always consult a qualified physician for medical care.</li>
          <li>- Do not upload sensitive or personally identifiable patient health records.</li>
        </ul>
      </section>
    </div>
  );
}
