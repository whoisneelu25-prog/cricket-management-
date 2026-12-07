import React, { useMemo } from 'react';
import { Award, ChevronRight } from 'lucide-react';
import { MatchFormat, Player } from '../../types/cricket';

interface MilestoneWatchWidgetProps {
  squad: Player[];
  onSelectPlayer: (player: Player) => void;
}

interface MilestoneItem {
  player: Player;
  format: MatchFormat;
  label: string;
  current: number;
  target: number;
  remaining: number;
  pct: number;
}

const RUN_MILESTONES = [1000, 2000, 3000, 5000, 7500, 10000, 12500, 15000];
const WICKET_MILESTONES = [50, 100, 150, 200, 250, 300, 400, 500];
const MATCH_MILESTONES = [50, 100, 150, 200, 250, 300];

export const MilestoneWatchWidget: React.FC<MilestoneWatchWidgetProps> = ({
  squad,
  onSelectPlayer,
}) => {
  const milestones = useMemo(() => {
    const items: MilestoneItem[] = [];
    const formats: MatchFormat[] = ['TEST', 'ODI', 'T20I'];

    for (const player of squad) {
      for (const fmt of formats) {
        const s = player.stats?.[fmt];
        if (!s) continue;

        // Check Runs
        for (const target of RUN_MILESTONES) {
          const rem = target - s.runs;
          if (rem > 0 && rem <= Math.max(120, target * 0.08)) {
            items.push({
              player,
              format: fmt,
              label: `${target.toLocaleString()} ${fmt} Runs`,
              current: s.runs,
              target,
              remaining: rem,
              pct: Math.min(99, Math.round((s.runs / target) * 100)),
            });
            break;
          }
        }

        // Check Wickets
        for (const target of WICKET_MILESTONES) {
          const rem = target - s.wickets;
          if (rem > 0 && rem <= 10) {
            items.push({
              player,
              format: fmt,
              label: `${target} ${fmt} Wickets`,
              current: s.wickets,
              target,
              remaining: rem,
              pct: Math.min(99, Math.round((s.wickets / target) * 100)),
            });
            break;
          }
        }

        // Check Matches
        for (const target of MATCH_MILESTONES) {
          const rem = target - s.matches;
          if (rem > 0 && rem <= 5) {
            items.push({
              player,
              format: fmt,
              label: `${target} ${fmt} Caps`,
              current: s.matches,
              target,
              remaining: rem,
              pct: Math.min(99, Math.round((s.matches / target) * 100)),
            });
            break;
          }
        }
      }
    }

    return items.sort((a, b) => b.pct - a.pct).slice(0, 4);
  }, [squad]);

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#1e2733] pb-3 mb-4">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
            <Award className="w-4 h-4 text-[#e2b64a]" /> Milestone Watch
          </span>
          <span className="text-[10px] font-mono text-[#8b97a3] uppercase">
            Approaching Records
          </span>
        </div>

        {milestones.length > 0 ? (
          <div className="space-y-2.5">
            {milestones.map((m, idx) => (
              <button
                key={`${m.player.id}-${m.format}-${m.label}-${idx}`}
                onClick={() => onSelectPlayer(m.player)}
                className="w-full text-left bg-[#10151c] hover:bg-[#151c26] border border-[#1e2733] hover:border-[#e2b64a]/40 rounded-xl p-3 transition cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#e8edf2] group-hover:text-[#ffe9a8] transition">
                      {m.player.shortName}
                    </span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#070a0e] text-[#8fb2d9] border border-[#1e2733]">
                      {m.format}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-mono text-[#e2b64a] font-bold">
                    <span>{m.remaining} away</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8b97a3] group-hover:text-[#e2b64a]" />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#8b97a3] mb-1.5">
                  <span>Target: {m.label}</span>
                  <span className="font-mono">
                    {m.current.toLocaleString()} / {m.target.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#070a0e] rounded-full overflow-hidden border border-[#1e2733]">
                  <div
                    className="h-full bg-gradient-to-r from-[#e2b64a]/70 to-[#e2b64a] rounded-full transition-all"
                    style={{ width: `${m.pct}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs text-[#8b97a3] text-center py-6">
            No players within immediate milestone range. Play more matches to track upcoming records!
          </div>
        )}
      </div>
    </div>
  );
};
