import React from 'react';
import { CloudSun, Compass, Flame, Wind, Droplets } from 'lucide-react';
import { Match } from '../../types/cricket';

interface MatchdayScoutingWidgetProps {
  nextMatch?: Match | null;
  opponentName?: string;
}

export const MatchdayScoutingWidget: React.FC<MatchdayScoutingWidgetProps> = ({
  nextMatch,
  opponentName,
}) => {
  if (!nextMatch || !nextMatch.pitch || !nextMatch.weather) {
    return (
      <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5 flex flex-col justify-center items-center text-center">
        <CloudSun className="w-6 h-6 text-[#8b97a3] mb-2" />
        <div className="text-xs font-bold text-[#e8edf2]">No Upcoming Matchday</div>
        <div className="text-[11px] text-[#8b97a3] mt-1">
          Advance the calendar or schedule a tour to unlock Pitch & Weather Scouting.
        </div>
      </div>
    );
  }

  const { pitch, weather, format } = nextMatch;
  const paceHelp = Math.min(100, Math.max(15, Math.round(pitch.paceBonus * 100)));
  const spinHelp = Math.min(100, Math.max(15, Math.round(pitch.spinBonus * 100)));
  const swingPct = Math.min(100, Math.max(10, Math.round(weather.swingBonus * 100)));
  const battingEase = Math.min(
    100,
    Math.max(20, Math.round(100 - (paceHelp * 0.35 + spinHelp * 0.35)))
  );

  const tossAdvice =
    format === 'TEST'
      ? pitch.type === 'GREEN_SEAMER' || weather.type === 'OVERCAST_SWING'
        ? 'Bowl First (Early Seam & Swing)'
        : 'Bat First (Best Batting Surface Day 1-2)'
      : weather.type === 'HUMID' || format === 'T20I'
      ? 'Bowl First (Chase Under Lights / Dew Factor)'
      : 'Bat First (Set a Strong Total)';

  const bowlingSplit =
    spinHelp > paceHelp + 10
      ? '2 Pacers + 2 Spinners'
      : paceHelp > spinHelp + 15
      ? '3-4 Pacers + 1 Spinner'
      : '3 Pacers + 1-2 Spinners';

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#1e2733] pb-3 mb-4">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
            <CloudSun className="w-4 h-4 text-[#e2b64a]" /> Pitch & Weather Scouting
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#10151c] text-[#ffe9a8] border border-[#e2b64a]/30">
            {format} {opponentName ? `vs ${opponentName}` : ''}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2">
            <div className="text-[10px] text-[#8b97a3] uppercase">Surface</div>
            <div className="text-[11px] font-bold text-[#e8edf2] truncate">
              {pitch.type.replace(/_/g, ' ')}
            </div>
          </div>
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2">
            <div className="text-[10px] text-[#8b97a3] uppercase flex items-center gap-1">
              <Droplets className="w-3 h-3 text-[#8fb2d9]" /> Weather
            </div>
            <div className="text-[11px] font-bold text-[#8fb2d9] truncate">
              {weather.type.replace(/_/g, ' ')}
            </div>
          </div>
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2">
            <div className="text-[10px] text-[#8b97a3] uppercase flex items-center gap-1">
              <Wind className="w-3 h-3 text-[#34d399]" /> Swing
            </div>
            <div className="text-xs font-mono font-bold text-[#34d399]">{swingPct}%</div>
          </div>
        </div>

        <div className="space-y-2 mb-3">
          <div>
            <div className="flex justify-between text-[10px] text-[#8b97a3] mb-1">
              <span>Batting Ease</span>
              <span className="font-mono text-[#e8edf2]">{battingEase}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#10151c] rounded-full overflow-hidden">
              <div className="h-full bg-[#e2b64a] rounded-full" style={{ width: `${battingEase}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-[#8b97a3] mb-1">
              <span>Pace & Seam Assistance</span>
              <span className="font-mono text-[#8fb2d9]">{paceHelp}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#10151c] rounded-full overflow-hidden">
              <div className="h-full bg-[#8fb2d9] rounded-full" style={{ width: `${paceHelp}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-[#8b97a3] mb-1">
              <span>Spin & Turn Assistance</span>
              <span className="font-mono text-[#34d399]">{spinHelp}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#10151c] rounded-full overflow-hidden">
              <div className="h-full bg-[#34d399] rounded-full" style={{ width: `${spinHelp}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-2.5 space-y-1 text-[11px]">
        <div className="flex items-center justify-between">
          <span className="text-[#8b97a3] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#e2b64a]" /> Toss Call:
          </span>
          <span className="font-bold text-[#ffe9a8]">{tossAdvice}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#8b97a3] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#34d399]" /> Attack Split:
          </span>
          <span className="font-bold text-[#e8edf2]">{bowlingSplit}</span>
        </div>
      </div>
    </div>
  );
};
