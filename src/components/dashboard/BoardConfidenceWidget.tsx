import React, { useMemo } from 'react';
import { Crown, Award } from 'lucide-react';
import { CareerSave } from '../../types/cricket';

interface BoardConfidenceWidgetProps {
  career: CareerSave;
  onNavigateToRankings?: () => void;
}

export const BoardConfidenceWidget: React.FC<BoardConfidenceWidgetProps> = ({
  career,
  onNavigateToRankings,
}) => {
  const { ranks, confidence } = useMemo(() => {
    const userId = career.selectedTeamId;
    const rankings = career.teamRankings || {};
    const getRank = (fmt: 'TEST' | 'ODI' | 'T20I') => {
      const entries = Object.entries(rankings)
        .map(([id, r]) => ({ id, pts: r?.ratingPoints?.[fmt] ?? 100 }))
        .sort((a, b) => b.pts - a.pts);
      const idx = entries.findIndex((e) => e.id === userId);
      return {
        rank: idx >= 0 ? idx + 1 : '-',
        pts: rankings[userId]?.ratingPoints?.[fmt] ?? 100,
      };
    };

    const test = getRank('TEST');
    const odi = getRank('ODI');
    const t20i = getRank('T20I');

    const avgRank =
      ([test.rank, odi.rank, t20i.rank].filter((r): r is number => typeof r === 'number').reduce((a, b) => a + b, 0) ||
        15) / 3;
    const conf = Math.min(98, Math.max(45, Math.round(100 - (avgRank - 1) * 5)));

    return { ranks: { test, odi, t20i }, confidence: conf };
  }, [career.selectedTeamId, career.teamRankings]);

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#1e2733] pb-3 mb-4">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
            <Crown className="w-4 h-4 text-[#e2b64a]" /> Board & ICC Standings
          </span>
          {onNavigateToRankings && (
            <button
              onClick={onNavigateToRankings}
              className="text-[11px] text-[#e2b64a] hover:text-[#ffe9a8] font-bold cursor-pointer font-display"
            >
              Rankings →
            </button>
          )}
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-[11px] mb-1.5">
            <span className="text-[#8b97a3] font-semibold">Board Confidence</span>
            <span className="font-mono font-bold text-[#34d399]">{confidence}%</span>
          </div>
          <div className="w-full h-2 bg-[#10151c] rounded-full overflow-hidden border border-[#1e2733]">
            <div
              className="h-full bg-gradient-to-r from-[#16a34a] to-[#34d399] rounded-full"
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(['TEST', 'ODI', 'T20I'] as const).map((fmt) => {
            const data = fmt === 'TEST' ? ranks.test : fmt === 'ODI' ? ranks.odi : ranks.t20i;
            return (
              <div
                key={fmt}
                className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2.5 text-center"
              >
                <div className="text-[10px] text-[#8b97a3] font-mono font-bold">{fmt}</div>
                <div className="text-base font-mono font-extrabold text-[#e2b64a] mt-0.5">
                  #{data.rank}
                </div>
                <div className="text-[10px] font-mono text-[#8fb2d9]">{Math.round(data.pts)} pts</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#1e2733] flex items-center justify-between text-[11px] text-[#8b97a3]">
        <span className="flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-[#e2b64a]" /> ICC Championship Cycle
        </span>
        <span className="font-mono text-[#e8edf2]">Active</span>
      </div>
    </div>
  );
};
