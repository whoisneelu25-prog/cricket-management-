import React, { useMemo } from 'react';
import { Swords, TrendingUp } from 'lucide-react';
import { CareerSave, Match } from '../../types/cricket';
import { isTerminalMatchStatus } from '../../engine/matchEngine';

interface RivalryTrackerWidgetProps {
  career: CareerSave;
  nextOpponentId?: string | null;
  nextOpponentName?: string;
}

export const RivalryTrackerWidget: React.FC<RivalryTrackerWidgetProps> = ({
  career,
  nextOpponentId,
  nextOpponentName,
}) => {
  const { recentForm, overallStats, h2h } = useMemo(() => {
    const userId = career.selectedTeamId;
    const completed = (career.fixtures || [])
      .filter(
        (m: Match) =>
          isTerminalMatchStatus(m.status) &&
          (m.homeTeamId === userId || m.awayTeamId === userId)
      )
      .slice()
      .reverse();

    const form = completed.slice(0, 5).map((m) => {
      if (m.winnerTeamId === userId) return 'W';
      if (!m.winnerTeamId) return 'D';
      return 'L';
    });

    let wins = 0;
    let losses = 0;
    let draws = 0;
    for (const m of completed) {
      if (m.winnerTeamId === userId) wins++;
      else if (!m.winnerTeamId) draws++;
      else losses++;
    }

    let h2hWins = 0;
    let h2hLosses = 0;
    let h2hDraws = 0;
    if (nextOpponentId) {
      for (const m of completed) {
        if (m.homeTeamId === nextOpponentId || m.awayTeamId === nextOpponentId) {
          if (m.winnerTeamId === userId) h2hWins++;
          else if (!m.winnerTeamId) h2hDraws++;
          else h2hLosses++;
        }
      }
    }

    const total = wins + losses + draws;
    const winPct = total > 0 ? Math.round((wins / total) * 100) : 0;

    return {
      recentForm: form,
      overallStats: { wins, losses, draws, winPct },
      h2h: { wins: h2hWins, losses: h2hLosses, draws: h2hDraws },
    };
  }, [career.fixtures, career.selectedTeamId, nextOpponentId]);

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#1e2733] pb-3 mb-4">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
            <Swords className="w-4 h-4 text-[#e2b64a]" /> Form & Head-to-Head
          </span>
          <span className="text-[11px] font-mono font-bold text-[#e2b64a]">
            {overallStats.winPct}% Win Rate
          </span>
        </div>

        <div className="mb-3">
          <div className="text-[10px] text-[#8b97a3] uppercase mb-2">Last 5 Matches</div>
          {recentForm.length > 0 ? (
            <div className="flex items-center gap-2">
              {recentForm.map((res, i) => (
                <span
                  key={i}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-extrabold border ${
                    res === 'W'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : res === 'L'
                      ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      : 'bg-slate-500/15 text-slate-300 border-slate-500/30'
                  }`}
                >
                  {res}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-xs text-[#8b97a3]">No completed matches yet this career.</div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2 text-center">
            <div className="text-[10px] text-[#8b97a3] uppercase">Won</div>
            <div className="text-sm font-mono font-bold text-emerald-400">{overallStats.wins}</div>
          </div>
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2 text-center">
            <div className="text-[10px] text-[#8b97a3] uppercase">Lost</div>
            <div className="text-sm font-mono font-bold text-rose-400">{overallStats.losses}</div>
          </div>
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2 text-center">
            <div className="text-[10px] text-[#8b97a3] uppercase">Draw/Tie</div>
            <div className="text-sm font-mono font-bold text-slate-300">{overallStats.draws}</div>
          </div>
        </div>
      </div>

      {nextOpponentId && (
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-2.5 flex items-center justify-between text-[11px]">
          <span className="text-[#8b97a3] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#8fb2d9]" /> H2H vs {nextOpponentName || nextOpponentId}:
          </span>
          <span className="font-mono font-bold text-[#e8edf2]">
            {h2h.wins}W - {h2h.losses}L - {h2h.draws}D
          </span>
        </div>
      )}
    </div>
  );
};
