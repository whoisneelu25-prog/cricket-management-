import React, { useMemo } from 'react';
import { Flame, BatteryWarning, HeartHandshake } from 'lucide-react';
import { Player } from '../../types/cricket';

interface DressingRoomWidgetProps {
  squad: Player[];
  onSelectPlayer: (player: Player) => void;
}

export const DressingRoomWidget: React.FC<DressingRoomWidgetProps> = ({
  squad,
  onSelectPlayer,
}) => {
  const { hotForm, fatigued, avgFitness } = useMemo(() => {
    const fit = squad.filter((p) => !p.injuryDaysRemaining || p.injuryDaysRemaining <= 0);
    const hot = fit
      .slice()
      .sort((a, b) => (b.currentForm ?? 50) - (a.currentForm ?? 50))
      .slice(0, 3);
    const tired = fit
      .filter((p) => (p.fitness ?? 85) < 70)
      .sort((a, b) => (a.fitness ?? 85) - (b.fitness ?? 85))
      .slice(0, 2);
    const fitnessAvg =
      fit.length > 0
        ? Math.round(fit.reduce((sum, p) => sum + (p.fitness ?? 85), 0) / fit.length)
        : 85;

    return { hotForm: hot, fatigued: tired, avgFitness: fitnessAvg };
  }, [squad]);

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#1e2733] pb-3 mb-4">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
            <HeartHandshake className="w-4 h-4 text-[#e2b64a]" /> Dressing Room & Form
          </span>
          <span className="text-[11px] font-mono font-bold text-[#34d399]">
            Squad Fit {avgFitness}%
          </span>
        </div>

        <div className="mb-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#8b97a3] mb-2 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#e2b64a]" /> In-Form Players
          </div>
          <div className="space-y-1.5">
            {hotForm.map((p) => (
              <button
                key={p.id}
                onClick={() => onSelectPlayer(p)}
                className="w-full text-left bg-[#10151c] hover:bg-[#151c26] border border-[#1e2733] rounded-lg px-3 py-2 flex items-center justify-between transition cursor-pointer"
              >
                <span className="text-xs font-bold text-[#e8edf2]">{p.shortName}</span>
                <span className="text-[11px] font-mono font-bold text-[#e2b64a]">
                  FORM {Math.round(p.currentForm ?? 50)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {fatigued.length > 0 && (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
              <BatteryWarning className="w-3.5 h-3.5" /> Fatigue Watch
            </div>
            <div className="space-y-1.5">
              {fatigued.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectPlayer(p)}
                  className="w-full text-left bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 rounded-lg px-3 py-1.5 flex items-center justify-between transition cursor-pointer"
                >
                  <span className="text-xs font-semibold text-amber-200">{p.shortName}</span>
                  <span className="text-[11px] font-mono font-bold text-amber-300">
                    FIT {Math.round(p.fitness ?? 85)}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
