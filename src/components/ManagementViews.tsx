import { useState } from 'react';
import {
  Building2,
  Check,
  Download,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AppointmentRecord,
  DoctorRecord,
  InvoiceRecord,
  PatientRecord,
  RoomId,
  StaffRecord,
} from '../types.ts';
import { HOSPITAL_ROOMS } from '../data/demoData.ts';

function downloadCsv(filename: string, rows: string[][]): void {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/* =========================== PATIENT MANAGEMENT =========================== */
interface PatientManagementProps {
  patients: PatientRecord[];
  onAddPatient: (p: Omit<PatientRecord, 'id'>) => void;
  onUpdateStatus: (id: string, status: PatientRecord['status']) => void;
  onDeletePatient: (id: string) => void;
}

export function PatientManagementView({
  patients,
  onAddPatient,
  onUpdateStatus,
  onDeletePatient,
}: PatientManagementProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PatientRecord['status']>('All');
  const [selected, setSelected] = useState<PatientRecord | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [age, setAge] = useState('32');
  const [gender, setGender] = useState<PatientRecord['gender']>('Female');
  const [phone, setPhone] = useState('+91 90002 ');
  const [roomId, setRoomId] = useState<RoomId>('general-medicine');
  const [notes, setNotes] = useState('Fictional demonstration profile.');

  const filtered = patients.filter((p) => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.department.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const room = HOSPITAL_ROOMS.find((r) => r.id === roomId) ?? HOSPITAL_ROOMS[0];
    onAddPatient({
      name: name.trim(),
      age: Math.max(0, Math.min(120, Number(age) || 30)),
      gender,
      phone: phone.trim() || '+91 90000 00000',
      department: room.name,
      roomId: room.id,
      status: 'Active',
      lastVisit: new Date().toISOString().slice(0, 10),
      notes: notes.trim() || 'Fictional demo profile.',
    });
    setName('');
    setAge('32');
    setNotes('Fictional demonstration profile.');
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-sky-100 bg-sky-50/60 px-4 py-2.5 text-xs text-sky-900">
        Privacy notice: All patient entries shown here are completely fictional demonstration records stored locally in your browser.
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient name, ID, or department..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['All', 'Active', 'Scheduled', 'Follow-up', 'Discharged'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Demo Patient
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Age / Gender</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Last Visit</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                    No matching patient records found. Try another search or add a new fictional record.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelected(p)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-sky-700 whitespace-nowrap">{p.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{p.name}</td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {p.age} · {p.gender}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{p.department}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">{p.lastVisit}</td>
                    <td className="px-4 py-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={p.status}
                        onChange={(e) => onUpdateStatus(p.id, e.target.value as PatientRecord['status'])}
                        aria-label={`Status for ${p.name}`}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none"
                      >
                        <option value="Active">Active</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="Follow-up">Follow-up</option>
                        <option value="Discharged">Discharged</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => {
                          if (selected?.id === p.id) setSelected(null);
                          onDeletePatient(p.id);
                        }}
                        aria-label={`Remove ${p.name}`}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Detail Panel */}
      {selected && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono text-sky-700">{selected.id}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.department}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.status}</span>
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">{selected.name}</h3>
            <p className="text-xs text-slate-600 tabular-nums">
              {selected.age} years · {selected.gender} · {selected.phone} · Last visit {selected.lastVisit}
            </p>
            <p className="text-sm text-slate-700 pt-1">{selected.notes}</p>
          </div>
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="self-start rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close patient details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Add Patient Modal */}
      {showModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Add Fictional Patient Record
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name (Fictional)</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Arjun Mehta"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as PatientRecord['gender'])}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone (Demo)</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                  <select
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value as RoomId)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  >
                    {HOSPITAL_ROOMS.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Administrative Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 cursor-pointer"
              >
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* =========================== APPOINTMENT MANAGEMENT =========================== */
interface AppointmentManagementProps {
  appointments: AppointmentRecord[];
  doctors: DoctorRecord[];
  prefillRoomId?: RoomId | null;
  onClearPrefillRoom?: () => void;
  onAddAppointment: (a: Omit<AppointmentRecord, 'id'>) => void;
  onUpdateStatus: (id: string, status: AppointmentRecord['status']) => void;
  onDeleteAppointment: (id: string) => void;
}

export function AppointmentManagementView({
  appointments,
  doctors,
  prefillRoomId,
  onClearPrefillRoom,
  onAddAppointment,
  onUpdateStatus,
  onDeleteAppointment,
}: AppointmentManagementProps) {
  const [filter, setFilter] = useState<'All' | AppointmentRecord['status']>('All');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(Boolean(prefillRoomId));

  const [patientName, setPatientName] = useState('');
  const [roomId, setRoomId] = useState<RoomId>(prefillRoomId ?? 'general-medicine');
  const [date, setDate] = useState('2026-12-23');
  const [time, setTime] = useState('10:30 AM');
  const [type, setType] = useState<AppointmentRecord['type']>('Routine Check');

  const filtered = appointments.filter((a) => {
    const matchesStatus = filter === 'All' || a.status === filter;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      a.patientName.toLowerCase().includes(q) ||
      a.doctorName.toLowerCase().includes(q) ||
      a.department.toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  const closeModal = () => {
    setShowModal(false);
    onClearPrefillRoom?.();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    const room = HOSPITAL_ROOMS.find((r) => r.id === roomId) ?? HOSPITAL_ROOMS[0];
    const matchingDoc = doctors.find((d) => d.roomId === roomId)?.name ?? room.leadDoctor;
    onAddAppointment({
      patientName: patientName.trim(),
      doctorName: matchingDoc,
      department: room.name,
      roomId: room.id,
      date,
      time,
      type,
      status: 'Confirmed',
    });
    setPatientName('');
    closeModal();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, doctor, or wing..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['All', 'Confirmed', 'Pending', 'Completed', 'Cancelled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  filter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Appointment
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">Ref</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Doctor & Department</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                    No appointments match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-sky-700 whitespace-nowrap">{a.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{a.patientName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="text-slate-800">{a.doctorName}</p>
                      <p className="text-xs text-slate-500">{a.department}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {a.date} · {a.time}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{a.type}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <select
                        value={a.status}
                        onChange={(e) => onUpdateStatus(a.id, e.target.value as AppointmentRecord['status'])}
                        aria-label={`Appointment status for ${a.patientName}`}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Pending">Pending</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteAppointment(a.id)}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        aria-label={`Delete appointment ${a.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Schedule Demo Appointment
              </h3>
              <button type="button" onClick={closeModal} className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Patient Name (Fictional)</label>
                <input
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g., Kavya Sharma"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Consultation Room</label>
                <select
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value as RoomId)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                >
                  {HOSPITAL_ROOMS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.code})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Time Slot</label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  >
                    {['09:00 AM', '09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '04:30 PM'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Visit Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AppointmentRecord['type'])}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                >
                  <option value="Routine Check">Routine Check</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Registration">Registration</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={closeModal} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 cursor-pointer">
                Book Slot
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* =========================== DOCTOR MANAGEMENT =========================== */
interface DoctorManagementProps {
  doctors: DoctorRecord[];
  onCycleAvailability: (id: string) => void;
  onLocateRoom: (roomId: RoomId) => void;
}

export function DoctorManagementView({
  doctors,
  onCycleAvailability,
  onLocateRoom,
}: DoctorManagementProps) {
  const [search, setSearch] = useState('');
  const [availFilter, setAvailFilter] = useState<'All' | DoctorRecord['availability']>('All');

  const filtered = doctors.filter((d) => {
    const matchAvail = availFilter === 'All' || d.availability === availFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.specialty.toLowerCase().includes(q) ||
      d.languages.some((l) => l.toLowerCase().includes(q));
    return matchAvail && matchQ;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctor, specialty, or language..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['All', 'Available', 'In Consultation', 'Off Duty'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setAvailFilter(st)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                availFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((doc) => (
          <div
            key={doc.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-sky-300 transition-colors"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-sky-700">{doc.roomCode} · {doc.specialty}</p>
                  <h3 className="mt-1 font-display text-base font-semibold text-slate-900">{doc.name}</h3>
                </div>
                <span
                  className={`text-xs font-medium shrink-0 ${
                    doc.availability === 'Available'
                      ? 'text-teal-700'
                      : doc.availability === 'In Consultation'
                        ? 'text-sky-700'
                        : 'text-slate-500'
                  }`}
                >
                  {doc.availability}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p>Hours: {doc.hours}</p>
                <p className="tabular-nums">Experience: {doc.experienceYears} years · Queue: {doc.activeQueue}</p>
                <p>Languages: {doc.languages.join(', ')}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onCycleAvailability(doc.id)}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Update Status
              </button>
              <button
                type="button"
                onClick={() => onLocateRoom(doc.roomId)}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Building2 className="h-3.5 w-3.5" />
                Visit Room
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================== BILLING MANAGEMENT =========================== */
interface BillingManagementProps {
  invoices: InvoiceRecord[];
  onAddInvoice: (inv: Omit<InvoiceRecord, 'id'>) => void;
  onMarkPaid: (id: string) => void;
}

export function BillingManagementView({
  invoices,
  onAddInvoice,
  onMarkPaid,
}: BillingManagementProps) {
  const [showModal, setShowModal] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [department, setDepartment] = useState('General Medicine');
  const [service, setService] = useState('Outpatient Consultation (Demo)');
  const [amount, setAmount] = useState('900');

  const paidSum = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const pendingSum = invoices.filter((i) => i.status === 'Pending').reduce((s, i) => s + i.amount, 0);
  const overdueSum = invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.amount, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    onAddInvoice({
      patientName: patientName.trim(),
      department,
      service: service.trim() || 'Consultation Fee (Demo)',
      date: new Date().toISOString().slice(0, 10),
      amount: Math.max(0, Number(amount) || 500),
      status: 'Pending',
    });
    setPatientName('');
    setShowModal(false);
  };

  const handleExportCsv = () => {
    downloadCsv('medi-adim-demo-billing.csv', [
      ['Invoice ID', 'Patient', 'Department', 'Service', 'Date', 'Amount (INR)', 'Status'],
      ...invoices.map((i) => [i.id, i.patientName, i.department, i.service, i.date, String(i.amount), i.status]),
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Collected (Demo)</p>
          <p className="mt-2 font-display text-2xl font-bold text-teal-700 tabular-nums">
            ₹{paidSum.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Pending Invoices</p>
          <p className="mt-2 font-display text-2xl font-bold text-sky-700 tabular-nums">
            ₹{pendingSum.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Overdue Invoices</p>
          <p className="mt-2 font-display text-2xl font-bold text-amber-700 tabular-nums">
            ₹{overdueSum.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">Fictional billing figures for demonstration only.</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Create Invoice
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">Invoice</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-sky-700 whitespace-nowrap">{inv.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{inv.patientName}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {inv.service} · <span className="text-slate-400">{inv.department}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">{inv.date}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                    ₹{inv.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium whitespace-nowrap">
                    <span
                      className={
                        inv.status === 'Paid'
                          ? 'text-teal-700'
                          : inv.status === 'Overdue'
                            ? 'text-red-700'
                            : 'text-amber-700'
                      }
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    {inv.status !== 'Paid' ? (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(inv.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-100 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark Paid
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Settled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">Create Demo Invoice</h3>
              <button type="button" onClick={() => setShowModal(false)} className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Patient Name</label>
                <input required value={patientName} onChange={(e) => setPatientName(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none">
                  {HOSPITAL_ROOMS.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Service Description</label>
                <input value={service} onChange={(e) => setService(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Amount (INR)</label>
                <input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-sky-500 focus:outline-none" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 cursor-pointer">Create</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* =========================== STAFF MANAGEMENT =========================== */
interface StaffManagementProps {
  staff: StaffRecord[];
  onAddStaff: (s: Omit<StaffRecord, 'id'>) => void;
  onToggleShiftStatus: (id: string) => void;
}

export function StaffManagementView({
  staff,
  onAddStaff,
  onToggleShiftStatus,
}: StaffManagementProps) {
  const [shiftFilter, setShiftFilter] = useState<'All' | StaffRecord['shift']>('All');
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Front Desk Coordinator');
  const [department, setDepartment] = useState('General Medicine');
  const [shift, setShift] = useState<StaffRecord['shift']>('Morning');
  const [extension, setExtension] = useState('112');

  const filtered = staff.filter((s) => shiftFilter === 'All' || s.shift === shiftFilter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddStaff({
      name: name.trim(),
      role: role.trim(),
      department,
      shift,
      status: 'On Duty',
      extension: extension.trim() || '100',
    });
    setName('');
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['All', 'Morning', 'Afternoon', 'Night'] as const).map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => setShiftFilter(sh)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                shiftFilter === sh ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {sh} Shift
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 whitespace-nowrap cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Staff Member
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">Ext</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-sky-700 whitespace-nowrap">{member.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{member.name}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{member.role}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{member.department}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{member.shift}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">{member.extension}</td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onToggleShiftStatus(member.id)}
                      className={`text-xs font-medium hover:underline cursor-pointer ${
                        member.status === 'On Duty'
                          ? 'text-teal-700'
                          : member.status === 'Break'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {member.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">Add Demo Staff Member</h3>
              <button type="button" onClick={() => setShowModal(false)} className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
                <input value={role} onChange={(e) => setRole(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                  <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none">
                    <option value="Administration">Administration</option>
                    {HOSPITAL_ROOMS.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Shift</label>
                  <select value={shift} onChange={(e) => setShift(e.target.value as StaffRecord['shift'])} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none">
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Night">Night</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Desk Extension</label>
                <input value={extension} onChange={(e) => setExtension(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums focus:border-sky-500 focus:outline-none" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 cursor-pointer">Add Staff</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
