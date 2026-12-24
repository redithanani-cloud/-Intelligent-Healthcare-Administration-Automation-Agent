import { useEffect, useRef, useState } from 'react';
import { Clock, Info, MessageSquare, CalendarPlus, ShieldAlert, UserRound } from 'lucide-react';
import type { HospitalRoom, RoomId } from '../types.ts';
import { HOSPITAL_ROOMS, ROOM_MAP } from '../data/demoData.ts';
import { MedicalIllustration } from './MedicalIllustration.tsx';

interface VirtualHospitalProps {
  selectedRoomId: RoomId;
  navigationToken: number; // increments when AI or user commands robot navigation
  onSelectRoom: (roomId: RoomId) => void;
  onAskAboutRoom: (room: HospitalRoom) => void;
  onBookRoom: (room: HospitalRoom) => void;
}

type RobotPhase = 'idle' | 'walking-corridor' | 'walking-to-door' | 'entering' | 'inside';

const LOBBY_X = 448;
const LOBBY_Y = 230;

export function VirtualHospital({
  selectedRoomId,
  navigationToken,
  onSelectRoom,
  onAskAboutRoom,
  onBookRoom,
}: VirtualHospitalProps) {
  const [robotPos, setRobotPos] = useState<{ x: number; y: number }>({ x: LOBBY_X, y: LOBBY_Y });
  const [robotPhase, setRobotPhase] = useState<RobotPhase>('idle');
  const [openDoorRoom, setOpenDoorRoom] = useState<RoomId | null>(null);
  const [facingLeft, setFacingLeft] = useState(false);
  const [infoOpen, setInfoOpen] = useState(true);
  const timersRef = useRef<number[]>([]);

  const selectedRoom = ROOM_MAP.get(selectedRoomId) ?? HOSPITAL_ROOMS[0];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (navigationToken === 0) return;
    const room = ROOM_MAP.get(selectedRoomId);
    if (!room) return;

    clearTimers();
    setOpenDoorRoom(null);
    setInfoOpen(true);

    const corridorY = room.floor === 'Ground Wing' ? 214 : 246;
    const currentX = robotPos.x;

    // Step 1: Move horizontally along central corridor
    setFacingLeft(room.doorX < currentX);
    setRobotPhase('walking-corridor');
    setRobotPos({ x: room.doorX, y: corridorY });

    // Step 2: Turn toward door & open door
    const t1 = window.setTimeout(() => {
      setRobotPhase('walking-to-door');
      setOpenDoorRoom(room.id);
      setRobotPos({ x: room.doorX, y: room.doorY });
    }, 680);

    // Step 3: Enter the consultation room
    const t2 = window.setTimeout(() => {
      setRobotPhase('entering');
      setRobotPos({ x: room.entryX, y: room.entryY });
    }, 1150);

    // Step 4: Arrive inside & wave
    const t3 = window.setTimeout(() => {
      setRobotPhase('inside');
    }, 1650);

    timersRef.current = [t1, t2, t3];
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoomId, navigationToken]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const isWalking = robotPhase === 'walking-corridor' || robotPhase === 'walking-to-door' || robotPhase === 'entering';

  const statusText =
    robotPhase === 'inside'
      ? `MediBot arrived at ${selectedRoom.name} (${selectedRoom.code})`
      : isWalking
        ? `MediBot is walking to ${selectedRoom.name}...`
        : 'Click any consultation room or ask the AI to guide MediBot';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      {/* Header row */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Interactive Virtual Hospital
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {statusText}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Navigation demo only</span>
          <span aria-hidden="true">·</span>
          <span>Not a medical diagnosis</span>
        </div>
      </div>

      {/* Main Split: 3D-style Hospital Floorplan + Info Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive Isometric-Feel Architectural Floorplan */}
        <div className="relative lg:col-span-8 bg-gradient-to-b from-sky-50/55 via-slate-50/70 to-teal-50/45 p-3 sm:p-5 overflow-x-auto">
          <div className="min-w-[680px]">
            <svg
              viewBox="0 0 896 460"
              className="w-full h-auto block select-none"
              role="group"
              aria-label="Virtual hospital consultation rooms"
            >
              <defs>
                <linearGradient id="floorBase" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#f1f5f9" />
                </linearGradient>
                <linearGradient id="corridorGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="50%" stopColor="#f0fdfa" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
                <filter id="roomShadow" x="-10%" y="-10%" width="120%" height="130%">
                  <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#0f172a" floodOpacity="0.08" />
                </filter>
                <filter id="activeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#0284c7" floodOpacity="0.28" />
                </filter>
              </defs>

              {/* Outer 3D building base extrusion */}
              <rect x="20" y="24" width="856" height="422" rx="20" fill="#cbd5e1" opacity="0.45" />
              <rect x="16" y="14" width="864" height="424" rx="20" fill="url(#floorBase)" stroke="#cbd5e1" strokeWidth="1.5" />

              {/* Wing Labels */}
              <text x="36" y="34" fontSize="11" fontWeight="600" fill="#64748b">
                Ground Wing · Rooms G-101 to G-105
              </text>
              <text x="36" y="426" fontSize="11" fontWeight="600" fill="#64748b">
                Upper Wing · Rooms U-201 to U-204 & Emergency Desk
              </text>

              {/* Central Atrium Corridor */}
              <rect
                x="32"
                y="190"
                width="832"
                height="80"
                rx="12"
                fill="url(#corridorGrad)"
                stroke="#bae6fd"
                strokeWidth="1.2"
              />
              {/* Subtle corridor guide lines */}
              <line x1="60" y1="230" x2="836" y2="230" stroke="#7dd3fc" strokeDasharray="8 8" strokeWidth="1.5" opacity="0.8" />
              <rect x="404" y="218" width="88" height="24" rx="12" fill="#ffffff" stroke="#bae6fd" strokeWidth="1" />
              <text x="448" y="234" fontSize="10" fontWeight="600" fill="#0369a1" textAnchor="middle">
                Main Atrium
              </text>

              {/* Render all 10 Consultation Rooms */}
              {HOSPITAL_ROOMS.map((room) => {
                const isSelected = room.id === selectedRoomId;
                const isDoorOpen = openDoorRoom === room.id || isSelected;
                const isTop = room.floor === 'Ground Wing';
                const x = room.wingX - 72;
                const y = isTop ? 44 : 284;
                const width = 144;
                const height = 128;
                const doorYPos = isTop ? y + height - 6 : y - 2;
                const strokeColor = room.isEmergency
                  ? isSelected
                    ? '#dc2626'
                    : '#fca5a5'
                  : isSelected
                    ? '#0284c7'
                    : '#cbd5e1';
                const fillColor = room.isEmergency
                  ? isSelected
                    ? '#fef2f2'
                    : '#fff5f5'
                  : isSelected
                    ? '#f0f9ff'
                    : '#ffffff';

                return (
                  <g
                    key={room.id}
                    onClick={() => onSelectRoom(room.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${room.name}, Room ${room.code}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectRoom(room.id);
                      }
                    }}
                  >
                    {/* 3D depth wall lip */}
                    <rect
                      x={x}
                      y={y + 8}
                      width={width}
                      height={height}
                      rx="14"
                      fill={room.isEmergency ? '#fecaca' : isSelected ? '#7dd3fc' : '#e2e8f0'}
                    />
                    {/* Room shell */}
                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      rx="14"
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth={isSelected ? '2.5' : '1.4'}
                      filter={isSelected ? 'url(#activeGlow)' : 'url(#roomShadow)'}
                    />
                    {/* Top color bar inside room */}
                    <rect
                      x={x + 12}
                      y={y + 12}
                      width={width - 24}
                      height="6"
                      rx="3"
                      fill={room.accent}
                      opacity={isSelected ? 1 : 0.45}
                    />
                    {/* Architectural mini furniture silhouette */}
                    <rect
                      x={x + 18}
                      y={isTop ? y + 32 : y + 84}
                      width="38"
                      height="18"
                      rx="4"
                      fill={room.isEmergency ? '#fee2e2' : '#e0f2fe'}
                    />
                    <rect
                      x={x + width - 50}
                      y={isTop ? y + 32 : y + 84}
                      width="32"
                      height="24"
                      rx="4"
                      fill="#f1f5f9"
                      stroke="#cbd5e1"
                      strokeWidth="0.8"
                    />
                    {/* Room Code */}
                    <text
                      x={room.wingX}
                      y={isTop ? y + 66 : y + 48}
                      fontSize="10.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                      fill={room.isEmergency ? '#b91c1c' : '#0369a1'}
                      textAnchor="middle"
                    >
                      {room.code}
                    </text>
                    {/* Room Name (wrapped cleanly if long) */}
                    <text
                      x={room.wingX}
                      y={isTop ? y + 86 : y + 66}
                      fontSize="11.5"
                      fontWeight="600"
                      fill="#0f172a"
                      textAnchor="middle"
                    >
                      {room.name.length > 18
                        ? room.id === 'emergency'
                          ? 'Emergency Desk'
                          : room.name.replace(' Consultation', '')
                        : room.name}
                    </text>
                    <text
                      x={room.wingX}
                      y={isTop ? y + 102 : y + 80}
                      fontSize="9.5"
                      fill="#64748b"
                      textAnchor="middle"
                    >
                      {room.leadDoctor.replace(' (Duty Lead)', '')}
                    </text>

                    {/* Animated sliding door */}
                    <g>
                      <rect
                        x={room.wingX - 24}
                        y={doorYPos}
                        width="48"
                        height="8"
                        rx="2"
                        fill={isDoorOpen ? '#ccfbf1' : '#e2e8f0'}
                      />
                      <rect
                        x={isDoorOpen ? room.wingX - 26 : room.wingX - 22}
                        y={doorYPos + 1}
                        width={isDoorOpen ? 10 : 21}
                        height="6"
                        rx="1.5"
                        fill={room.accent}
                        style={{ transition: 'all 380ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                      />
                      <rect
                        x={isDoorOpen ? room.wingX + 16 : room.wingX + 1}
                        y={doorYPos + 1}
                        width={isDoorOpen ? 10 : 21}
                        height="6"
                        rx="1.5"
                        fill={room.accent}
                        style={{ transition: 'all 380ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                      />
                    </g>

                    {/* Active pulse outline */}
                    {isSelected && (
                      <rect
                        x={x - 3}
                        y={y - 3}
                        width={width + 6}
                        height={height + 6}
                        rx="16"
                        fill="none"
                        stroke={room.isEmergency ? '#ef4444' : '#0ea5e9'}
                        strokeWidth="1.5"
                        strokeDasharray="6 4"
                        className="animate-room-glow pointer-events-none"
                      />
                    )}
                  </g>
                );
              })}

              {/* Animated Robot Mascot: MediBot */}
              <g
                style={{
                  transform: `translate(${robotPos.x}px, ${robotPos.y}px)`,
                  transition:
                    robotPhase === 'walking-corridor'
                      ? 'transform 650ms cubic-bezier(0.32, 0.72, 0.35, 1)'
                      : 'transform 460ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="pointer-events-none"
                aria-label="MediBot navigation assistant"
              >
                <g transform={`translate(-22, -32) scale(0.56)`}>
                  <g className={isWalking ? 'animate-robot-walk' : 'animate-robot-idle'}>
                    {/* Soft shadow */}
                    <ellipse cx="40" cy="96" rx="22" ry="6" fill="#0f172a" opacity="0.16" />
                    {/* Wheels / Feet */}
                    <rect x="24" y="84" width="12" height="10" rx="5" fill="#0c4a6e" />
                    <rect x="44" y="84" width="12" height="10" rx="5" fill="#0c4a6e" />
                    {/* Body */}
                    <rect x="18" y="48" width="44" height="38" rx="14" fill="#ffffff" stroke="#0284c7" strokeWidth="3.5" />
                    {/* Medical cross on chest */}
                    <rect x="37" y="59" width="6" height="16" rx="1.5" fill="#0d9488" />
                    <rect x="32" y="64" width="16" height="6" rx="1.5" fill="#0d9488" />
                    {/* Left arm */}
                    <rect x="8" y="54" width="10" height="22" rx="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
                    {/* Right waving arm */}
                    <g className={robotPhase === 'inside' ? 'animate-robot-wave' : ''}>
                      <rect x="62" y="54" width="10" height="22" rx="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
                    </g>
                    {/* Antenna */}
                    <line x1="40" y1="8" x2="40" y2="18" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="40" cy="6" r="4.5" fill="#14b8a6" />
                    {/* Head */}
                    <rect x="16" y="18" width="48" height="30" rx="12" fill="#f0f9ff" stroke="#0284c7" strokeWidth="3.5" />
                    {/* Visor */}
                    <rect x="22" y="24" width="36" height="18" rx="7" fill="#0c4a6e" />
                    {/* Expressive Eyes */}
                    <circle cx={facingLeft ? 31 : 33} cy="33" r="3.6" fill="#5eead4" />
                    <circle cx={facingLeft ? 45 : 47} cy="33" r="3.6" fill="#5eead4" />
                    {/* Friendly smile */}
                    <path d="M36 37 Q40 40 44 37" fill="none" stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                </g>
              </g>
            </svg>
          </div>
          {/* Quick room jump chips (interactive buttons) */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 px-1">
            {HOSPITAL_ROOMS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRoom(r.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  r.id === selectedRoomId
                    ? r.isEmergency
                      ? 'bg-red-600 text-white'
                      : 'bg-sky-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300 hover:text-sky-700'
                }`}
              >
                {r.code} · {r.id === 'emergency' ? 'Emergency' : r.name.replace(' Consultation', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Room Information Panel */}
        <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          {infoOpen && (
            <div className="animate-panel-enter space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="font-mono text-sky-700">{selectedRoom.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedRoom.floor}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-semibold text-slate-900">
                    {selectedRoom.name}
                  </h3>
                </div>
                {selectedRoom.isEmergency ? (
                  <ShieldAlert className="h-6 w-6 text-red-600 shrink-0" />
                ) : (
                  <Info className="h-5 w-5 text-teal-600 shrink-0" />
                )}
              </div>

              <MedicalIllustration
                roomId={selectedRoom.id}
                imageUrl={selectedRoom.imageUrl}
                alt={selectedRoom.imageCaption ?? `${selectedRoom.name} educational diagram`}
                className="h-36 w-full object-contain"
              />
              {selectedRoom.imageCaption && (
                <p className="text-[11px] leading-relaxed text-slate-500">
                  {selectedRoom.imageCaption} Source: {selectedRoom.imageSource}. Illustrative only — not proof of a condition.
                </p>
              )}

              <p className="text-sm leading-relaxed text-slate-600">
                {selectedRoom.description}
              </p>

              <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <UserRound className="h-4 w-4 text-sky-600 shrink-0" />
                  <span>Lead: {selectedRoom.leadDoctor}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-teal-600 shrink-0" />
                  <span>{selectedRoom.hours}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-800 mb-2">
                  Common Information Topics
                </h4>
                <ul className="space-y-1.5">
                  {selectedRoom.topics.map((topic) => (
                    <li key={topic} className="text-xs text-slate-600 flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 rounded-full bg-teal-500 shrink-0" aria-hidden="true" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onAskAboutRoom(selectedRoom)}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap ${
                selectedRoom.isEmergency
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-sky-600 hover:bg-sky-700'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              Ask AI About This Room
            </button>
            {!selectedRoom.isEmergency && (
              <button
                type="button"
                onClick={() => onBookRoom(selectedRoom)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 cursor-pointer whitespace-nowrap"
              >
                <CalendarPlus className="h-4 w-4" />
                Schedule Demo Visit
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
