import React, { useMemo, useState } from 'react';
import { Stethoscope, BatteryCharging, ClipboardCheck, CheckCircle2, AlertCircle, CalendarClock } from 'lucide-react';
import { CareerSave, MatchFormat, Player } from '../../types/cricket';

interface ManagerActionsHubProps {
  career: CareerSave;
  squad: Player[];
  onSelectPlayer: (player: Player) => void;
  onNavigateToSquad: () => void;
  onRestSquadDay?: () => void;
}

const BRIEFINGS = [
  { id: 'AGGRESSIVE', label: 'Aggressive Intent', desc: 'Positive powerplay & attacking fields' },
  { id: 'DISCIPLINE', label: 'Disciplined Line', desc: 'Build dot-ball pressure & patience' },
  { id: 'FIELDING', label: 'Sharp Fielding', desc: 'Extra slip catching & boundary saves' },
  { id: 'BALANCED', label: 'Balanced Prep', desc: 'Standard matchday routine' },
] as const;

export const ManagerActionsHub: React.FC<ManagerActionsHubProps> = ({
  career,
  squad,
  onSelectPlayer,
  onNavigateToSquad,
  onRestSquadDay,
}) => {
  const [briefing, setBriefing] = useState<string>('BALANCED');

  const { injured, formatChecks, activeTour } = useMemo(() => {
    const inj = squad.filter((p) => (p.injuryDaysRemaining ?? 0) > 0);
    const checks = (['TEST', 'ODI', 'T20I'] as MatchFormat[]).map((fmt) => {
      const fs = career.formatSquads?.[fmt];
      const ok = Boolean(fs?.captainId && fs?.wicketKeeperId && (fs?.squadPlayerIds?.length || 0) >= 11);
      return { fmt, ok };
    });
    const tour = (career.tours || []).find((t) => t.status === 'IN_PROGRESS' || t.status === 'UPCOMING');
    return { injured: inj, formatChecks: checks, activeTour: tour };
  }, [career.formatSquads, career.tours, squad]);

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e2733] pb-3 mb-4">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
          <ClipboardCheck className="w-4 h-4 text-[#e2b64a]" /> Manager Actions & Coaching Hub
        </span>
        {onRestSquadDay && (
          <button
            onClick={onRestSquadDay}
            className="px-3 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <BatteryCharging className="w-3.5 h-3.5" /> Run Recovery Camp
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pre-Match Briefing */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3.5">
          <div className="text-[10px] font-bold uppercase text-[#8b97a3] mb-2">
            Dressing Room Briefing
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {BRIEFINGS.map((b) => (
              <button
                key={b.id}
                onClick={() => setBriefing(b.id)}
                className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                  briefing === b.id
                    ? 'bg-[#e2b64a]/15 border-[#e2b64a] text-[#ffe9a8]'
                    : 'bg-[#070a0e] border-[#1e2733] text-[#8b97a3] hover:text-white'
                }`}
              >
                <div className="text-[11px] font-bold">{b.label}</div>
                <div className="text-[9px] opacity-80 truncate">{b.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Injury Ward */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3.5">
          <div className="text-[10px] font-bold uppercase text-[#8b97a3] mb-2 flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5 text-rose-400" /> Injury Ward ({injured.length})
          </div>
          {injured.length > 0 ? (
            <div className="space-y-1.5">
              {injured.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectPlayer(p)}
                  className="w-full flex items-center justify-between text-xs bg-rose-500/10 border border-rose-500/20 rounded-lg px-2.5 py-1.5 cursor-pointer"
                >
                  <span className="text-rose-200 font-semibold">{p.shortName}</span>
                  <span className="font-mono text-[10px] text-rose-300">
                    {p.injuryType || 'Injury'} ({p.injuryDaysRemaining}d)
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs text-emerald-400/90 py-4 text-center">
              All squad players 100% fit & available!
            </div>
          )}
        </div>

        {/* Format Captaincy & Tour Readiness */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3.5 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase text-[#8b97a3] mb-2 flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5 text-[#8fb2d9]" /> Format & Tour Readiness
            </div>
            <div className="grid grid-cols-3 gap-1.5 mb-2.5">
              {formatChecks.map((c) => (
                <button
                  key={c.fmt}
                  onClick={onNavigateToSquad}
                  className="bg-[#070a0e] border border-[#1e2733] rounded-lg p-1.5 flex items-center justify-center gap-1 text-[10px] font-mono font-bold cursor-pointer"
                >
                  {c.ok ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-3 h-3 text-amber-400" />
                  )}
                  <span className="text-[#e8edf2]">{c.fmt}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="text-[11px] bg-[#070a0e] border border-[#1e2733] rounded-lg px-2.5 py-2 flex items-center justify-between">
            <span className="text-[#8b97a3]">Tour Status:</span>
            <span className="font-bold text-[#ffe9a8] truncate max-w-[160px]">
              {activeTour ? activeTour.name : 'Bilateral Window'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
