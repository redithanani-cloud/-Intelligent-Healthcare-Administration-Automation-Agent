import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  Stethoscope,
  Users,
} from 'lucide-react';
import type {
  ActivityLog,
  AppointmentRecord,
  DoctorRecord,
  InvoiceRecord,
  NavSection,
  PatientRecord,
} from '../types.ts';
import { HOSPITAL_ROOMS } from '../data/demoData.ts';

interface DashboardViewProps {
  patients: PatientRecord[];
  appointments: AppointmentRecord[];
  doctors: DoctorRecord[];
  invoices: InvoiceRecord[];
  activities: ActivityLog[];
  onNavigate: (section: NavSection) => void;
  onOpenVirtualRoom: (roomId: PatientRecord['roomId']) => void;
}

export function DashboardView({
  patients,
  appointments,
  doctors,
  invoices,
  activities,
  onNavigate,
  onOpenVirtualRoom,
}: DashboardViewProps) {
  const confirmedAppts = appointments.filter((a) => a.status === 'Confirmed').length;
  const pendingAppts = appointments.filter((a) => a.status === 'Pending').length;
  const completedAppts = appointments.filter((a) => a.status === 'Completed').length;
  const availableDocs = doctors.filter((d) => d.availability === 'Available').length;
  const totalCollected = invoices
    .filter((i) => i.status === 'Paid')
    .reduce((sum, i) => sum + i.amount, 0);
  const pendingRevenue = invoices
    .filter((i) => i.status !== 'Paid')
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-sky-100 bg-gradient-to-r from-white via-sky-50/70 to-teal-50/60 p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Administrative Overview · Demonstration Dataset
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            Welcome to Medi Adim ai Operations
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Monitor fictional patient registrations, daily consultation queues, doctor rosters, and administrative billing across 10 hospital wings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open AI Assistant
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-sky-300 hover:text-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Manage Appointments
          </button>
        </div>
      </section>

      {/* Primary KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('patients')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-sky-300 cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Demo Patients</span>
            <Users className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {patients.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {patients.filter((p) => p.status === 'Active').length} active profiles
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('appointments')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-sky-300 cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Appointments</span>
            <CalendarDays className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {appointments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {confirmedAppts} confirmed · {pendingAppts} pending
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('doctors')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-sky-300 cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Doctor Availability</span>
            <Stethoscope className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {availableDocs}/{doctors.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Available for consultation desk
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('billing')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-sky-300 cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Demo Billing Collected</span>
            <CreditCard className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            ₹{totalCollected.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            ₹{pendingRevenue.toLocaleString('en-IN')} pending / overdue
          </p>
        </button>
      </section>

      {/* Appointment Statistics & Doctor Availability Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Appointment Distribution */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Appointment Status Breakdown
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Current fictional schedule snapshot
            </p>

            <div className="mt-5 space-y-4">
              {[
                { label: 'Confirmed', count: confirmedAppts, color: 'bg-sky-600' },
                { label: 'Pending Review', count: pendingAppts, color: 'bg-amber-500' },
                { label: 'Completed', count: completedAppts, color: 'bg-teal-600' },
                {
                  label: 'Cancelled',
                  count: appointments.filter((a) => a.status === 'Cancelled').length,
                  color: 'bg-slate-400',
                },
              ].map((item) => {
                const pct = appointments.length > 0 ? Math.round((item.count / appointments.length) * 100) : 0;
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.label}</span>
                      <span className="text-slate-500 tabular-nums">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
          >
            View full reports & analytics
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Doctor Availability Quick Table */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Doctor Availability
              </h3>
              <p className="text-xs text-slate-500">Live roster preview across consultation rooms</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('doctors')}
              className="text-xs font-medium text-sky-700 hover:text-sky-900 whitespace-nowrap cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-2.5">Doctor</th>
                  <th className="px-4 py-2.5">Department</th>
                  <th className="px-4 py-2.5">Room</th>
                  <th className="px-4 py-2.5 text-right">Queue</th>
                  <th className="px-5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.slice(0, 6).map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3 font-medium text-slate-900 whitespace-nowrap">{doc.name}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{doc.specialty}</td>
                    <td className="px-4 py-3 font-mono text-xs text-sky-700 whitespace-nowrap">{doc.roomCode}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-700">{doc.activeQueue}</td>
                    <td className="px-5 py-3 text-xs font-medium whitespace-nowrap">
                      <span
                        className={
                          doc.availability === 'Available'
                            ? 'text-teal-700'
                            : doc.availability === 'In Consultation'
                              ? 'text-sky-700'
                              : 'text-slate-500'
                        }
                      >
                        {doc.availability}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Department Overview + Recent Administrative Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Department Overview
              </h3>
              <p className="text-xs text-slate-500">Click a department to inspect its room in the virtual hospital</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HOSPITAL_ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => onOpenVirtualRoom(room.id)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-3 text-left transition-colors hover:border-sky-300 hover:bg-sky-50/60 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{room.name}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {room.code} · {room.floor}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 ml-2" />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Recent Administrative Activities
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 mb-4">
            Latest actions in this demonstration workspace
          </p>
          <ul className="divide-y divide-slate-100">
            {activities.slice(0, 7).map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm text-slate-800 leading-snug">{item.title}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <span>{item.department}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{item.time}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
