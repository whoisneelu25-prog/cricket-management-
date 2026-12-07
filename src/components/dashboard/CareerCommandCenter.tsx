import React, { useMemo } from 'react';
import { Trophy, Sparkles, Clock, Globe, Star, Users } from 'lucide-react';
import { CareerSave, Match, Player } from '../../types/cricket';
import { isTerminalMatchStatus } from '../../engine/matchEngine';

interface CareerCommandCenterProps {
  career: CareerSave;
  squad: Player[];
  onSelectPlayer: (player: Player) => void;
}

export const CareerCommandCenter: React.FC<CareerCommandCenterProps> = ({
  career,
  squad,
  onSelectPlayer,
}) => {
  const data = useMemo(() => {
    const userId = career.selectedTeamId;
    const completed = (career.fixtures || []).filter(
      (m: Match) => isTerminalMatchStatus(m.status) && (m.homeTeamId === userId || m.awayTeamId === userId)
    );

    // Home vs Away split
    let homeW = 0, homeL = 0, awayW = 0, awayL = 0;
    for (const m of completed) {
      const isHome = m.homeTeamId === userId;
      if (m.winnerTeamId === userId) {
        if (isHome) homeW++;
        else awayW++;
      } else if (m.winnerTeamId) {
        if (isHome) homeL++;
        else awayL++;
      }
    }

    // Format Dominance
    const fmtStats = (['TEST', 'ODI', 'T20I'] as const).map((fmt) => {
      const fm = completed.filter((m) => m.format === fmt);
      const w = fm.filter((m) => m.winnerTeamId === userId).length;
      return { fmt, played: fm.length, wins: w, pct: fm.length > 0 ? Math.round((w / fm.length) * 100) : 0 };
    });

    // Unbeaten streak
    let unbeaten = 0;
    for (let i = completed.length - 1; i >= 0; i--) {
      if (completed[i].winnerTeamId === userId || !completed[i].winnerTeamId) unbeaten++;
      else break;
    }

    // U-21 New-Gen Pipeline
    const u21 = squad
      .filter((p) => p.age <= 21)
      .sort((a, b) => b.odiRating - a.odiRating)
      .slice(0, 4);

    // 35+ Veteran Transition Watch
    const veterans = squad
      .filter((p) => p.age >= 35)
      .sort((a, b) => b.age - a.age)
      .slice(0, 3);

    // Age Curve
    const youth = squad.filter((p) => p.age < 23).length;
    const peak = squad.filter((p) => p.age >= 23 && p.age <= 30).length;
    const exp = squad.filter((p) => p.age >= 31 && p.age <= 34).length;
    const vet = squad.filter((p) => p.age >= 35).length;

    // Career MVP Impact Leaderboard
    const mvp = squad
      .slice()
      .map((p) => {
        const runs = (p.stats?.TEST?.runs || 0) + (p.stats?.ODI?.runs || 0) + (p.stats?.T20I?.runs || 0);
        const wkts = (p.stats?.TEST?.wickets || 0) + (p.stats?.ODI?.wickets || 0) + (p.stats?.T20I?.wickets || 0);
        return { player: p, score: runs + wkts * 20, runs, wkts };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    return { homeW, homeL, awayW, awayL, fmtStats, unbeaten, u21, veterans, youth, peak, exp, vet, mvp };
  }, [career.fixtures, career.selectedTeamId, squad]);

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e2733] pb-3 mb-4">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
          <Trophy className="w-4 h-4 text-[#e2b64a]" /> Career Dynasty & Analytics Hub
        </span>
        <span className="text-[11px] font-mono font-bold text-[#34d399]">
          Unbeaten Streak: {data.unbeaten}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Format Dominance + Home/Away */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3.5 space-y-3">
          <div className="text-[10px] font-bold uppercase text-[#8b97a3] flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#8fb2d9]" /> Format Dominance & Venues
          </div>
          <div className="grid grid-cols-3 gap-2">
            {data.fmtStats.map((f) => (
              <div key={f.fmt} className="bg-[#070a0e] border border-[#1e2733] rounded-lg p-2 text-center">
                <div className="text-[10px] font-mono text-[#8b97a3]">{f.fmt}</div>
                <div className="text-sm font-mono font-bold text-[#e2b64a]">{f.pct}%</div>
                <div className="text-[9px] text-[#8b97a3]">{f.wins}/{f.played} W</div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[11px] pt-1 border-t border-[#1e2733]">
            <span className="text-[#8b97a3]">Home: <strong className="text-emerald-400">{data.homeW}W</strong>-{data.homeL}L</span>
            <span className="text-[#8b97a3]">Away: <strong className="text-[#8fb2d9]">{data.awayW}W</strong>-{data.awayL}L</span>
          </div>
        </div>

        {/* U-21 New-Gen Pipeline */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-[#8b97a3] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#e2b64a]" /> New-Gen U-21 Pipeline
            </span>
            <span className="text-[10px] font-mono text-[#e2b64a]">POT 90</span>
          </div>
          <div className="space-y-1.5">
            {data.u21.map((p) => (
              <button
                key={p.id}
                onClick={() => onSelectPlayer(p)}
                className="w-full flex items-center justify-between text-xs bg-[#070a0e] hover:bg-[#151c26] border border-[#1e2733] rounded-lg px-2.5 py-1.5 cursor-pointer transition"
              >
                <span className="font-semibold text-[#e8edf2]">{p.shortName} ({p.age}y)</span>
                <span className="font-mono font-bold text-[#e2b64a]">OVR {p.odiRating}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Career MVP + Age Curve + 35+ Watch */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3.5 space-y-2.5">
          <div className="text-[10px] font-bold uppercase text-[#8b97a3] flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-[#e2b64a]" /> Career MVP & Age Curve
          </div>
          <div className="space-y-1">
            {data.mvp.map((m, idx) => (
              <button
                key={m.player.id}
                onClick={() => onSelectPlayer(m.player)}
                className="w-full flex items-center justify-between text-[11px] hover:text-[#ffe9a8] cursor-pointer"
              >
                <span className="text-[#e8edf2]">#{idx + 1} {m.player.shortName}</span>
                <span className="font-mono text-[#8fb2d9]">{m.runs}r / {m.wkts}w</span>
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-[#1e2733] flex items-center justify-between text-[10px] text-[#8b97a3]">
            <span className="flex items-center gap-1"><Users className="w-3 h-3" /> U23:{data.youth}</span>
            <span>Peak:{data.peak}</span>
            <span>31-34:{data.exp}</span>
            <span className="flex items-center gap-1 text-amber-300"><Clock className="w-3 h-3" /> 35+:{data.vet}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
