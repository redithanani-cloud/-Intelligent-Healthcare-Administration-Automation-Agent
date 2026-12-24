export type LanguageCode = 'en' | 'te' | 'hi' | 'ta' | 'kn';

export type NavSection =
  | 'home'
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'doctors'
  | 'billing'
  | 'staff'
  | 'assistant'
  | 'reports'
  | 'settings';

export type RoomId =
  | 'general-medicine'
  | 'cardiology'
  | 'dermatology'
  | 'dental'
  | 'eye'
  | 'neurology'
  | 'orthopedics'
  | 'pediatrics'
  | 'ent'
  | 'emergency';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechLocale: string;
  shortLabel: string;
}

export interface HospitalRoom {
  id: RoomId;
  code: string;
  name: string;
  floor: 'Ground Wing' | 'Upper Wing';
  wingX: number; // SVG logical x center (0-900)
  wingY: number; // SVG logical y center (0-460)
  doorX: number; // Robot stop x on corridor
  doorY: number; // Robot stop y on corridor
  entryX: number; // Inside room center x
  entryY: number; // Inside room center y
  accent: string;
  hours: string;
  description: string;
  topics: string[];
  leadDoctor: string;
  imageUrl?: string;
  imageCaption?: string;
  imageSource?: string;
  isEmergency?: boolean;
}

export interface PatientRecord {
  id: string;
  name: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  phone: string;
  department: string;
  roomId: RoomId;
  status: 'Active' | 'Scheduled' | 'Discharged' | 'Follow-up';
  lastVisit: string;
  notes: string;
}

export interface AppointmentRecord {
  id: string;
  patientName: string;
  doctorName: string;
  department: string;
  roomId: RoomId;
  date: string;
  time: string;
  type: 'General Inquiry' | 'Follow-up' | 'Routine Check' | 'Registration';
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
}

export interface DoctorRecord {
  id: string;
  name: string;
  specialty: string;
  roomId: RoomId;
  roomCode: string;
  availability: 'Available' | 'In Consultation' | 'Off Duty';
  hours: string;
  experienceYears: number;
  languages: string[];
  activeQueue: number;
}

export interface InvoiceRecord {
  id: string;
  patientName: string;
  department: string;
  service: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export interface StaffRecord {
  id: string;
  name: string;
  role: string;
  department: string;
  shift: 'Morning' | 'Afternoon' | 'Night';
  status: 'On Duty' | 'Break' | 'Off Shift';
  extension: string;
}

export interface ActivityLog {
  id: string;
  title: string;
  department: string;
  time: string;
  category: 'Appointment' | 'Registration' | 'Billing' | 'AI Query' | 'Schedule';
}

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64?: string;
  textContent?: string;
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: LanguageCode;
  timestamp: string;
  roomId?: RoomId;
  isEmergency?: boolean;
  cached?: boolean;
  attachments?: Array<{
    name: string;
    mimeType: string;
    sizeBytes: number;
    previewUrl?: string;
  }>;
  error?: string;
}

export interface AppSettings {
  defaultLanguage: LanguageCode;
  autoSpeak: boolean;
  speechRate: number;
  enableCache: boolean;
  showIntroOnLoad: boolean;
}
