import { useState } from 'react';
import {
  Activity,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  ShieldAlert,
  Sparkles,
  Smile,
  Stethoscope,
} from 'lucide-react';
import type { RoomId } from '../types.ts';

interface MedicalIllustrationProps {
  roomId: RoomId;
  imageUrl?: string;
  alt: string;
  className?: string;
}

function getRoomSvg(roomId: RoomId) {
  switch (roomId) {
    case 'cardiology':
      return HeartPulse;
    case 'neurology':
      return Brain;
    case 'orthopedics':
      return Bone;
    case 'eye':
      return Eye;
    case 'ent':
      return Ear;
    case 'dental':
      return Smile;
    case 'pediatrics':
      return Baby;
    case 'dermatology':
      return Sparkles;
    case 'emergency':
      return ShieldAlert;
    default:
      return Stethoscope;
  }
}

export function MedicalIllustration({
  roomId,
  imageUrl,
  alt,
  className = 'h-40 w-full object-contain',
}: MedicalIllustrationProps) {
  const [failed, setFailed] = useState(false);
  const Icon = getRoomSvg(roomId);
  const isEmergency = roomId === 'emergency';

  if (imageUrl && !failed) {
    return (
      <div className="relative overflow-hidden rounded-lg bg-white border border-slate-100 flex items-center justify-center p-2">
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={className}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-lg border p-6 text-center ${
        isEmergency
          ? 'bg-red-50/70 border-red-200 text-red-700'
          : 'bg-gradient-to-br from-sky-50 via-white to-teal-50 border-sky-100 text-sky-700'
      }`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-100">
        {isEmergency ? (
          <ShieldAlert className="h-7 w-7 text-red-600" />
        ) : roomId === 'general-medicine' ? (
          <Activity className="h-7 w-7 text-sky-600" />
        ) : (
          <Icon className="h-7 w-7 text-teal-600" />
        )}
      </div>
      <span className="mt-2.5 text-xs font-medium text-slate-600">
        Educational Department Graphic
      </span>
    </div>
  );
}
