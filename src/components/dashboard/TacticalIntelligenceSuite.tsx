import React, { useMemo, useState } from 'react';
import {
  Crosshair,
  Shield,
  Zap,
  Award,
  AlertTriangle,
  BarChart3,
  Users,
} from 'lucide-react';
import { CareerSave, Match, MatchFormat, Player } from '../../types/cricket';
import { getEffectivePlayersByCountry } from '../../data/squads';

interface TacticalIntelligenceSuiteProps {
  career: CareerSave;
  squad: Player[];
  nextMatch?: Match | null;
  opponentName?: string;
  onSelectPlayer: (player: Player) => void;
}

const getRating = (p: Player, fmt: MatchFormat): number =>
  (fmt === 'TEST' ? p.testRating : fmt === 'ODI' ? p.odiRating : p.t20Rating) ?? 75;

export const TacticalIntelligenceSuite: React.FC<TacticalIntelligenceSuiteProps> = ({
  career,
  squad,
  nextMatch,
  opponentName,
  onSelectPlayer,
}) => {
  const [fmt, setFmt] = useState<MatchFormat>(nextMatch?.format || 'ODI');

  const intel = useMemo(() => {
    const formatSquadIds = career.formatSquads?.[fmt]?.playingXI || [];
    const activeXI =
      formatSquadIds.length > 0
        ? squad.filter((p) => formatSquadIds.includes(p.id))
        : squad.slice().sort((a, b) => getRating(b, fmt) - getRating(a, fmt)).slice(0, 11);

    // 1. Opponent Key Threats
    const oppTeamId = nextMatch
      ? nextMatch.homeTeamId === career.selectedTeamId
        ? nextMatch.awayTeamId
        : nextMatch.homeTeamId
      : null;
    const oppPlayers = oppTeamId ? getEffectivePlayersByCountry(oppTeamId, career, true) : [];
    const oppThreatBat = oppPlayers
      .filter((p) => p.role === 'BATTER' || p.role === 'WICKETKEEPER_BATTER' || p.role === 'ALL_ROUNDER')
      .sort((a, b) => getRating(b, fmt) - getRating(a, fmt))[0];
    const oppThreatBowl = oppPlayers
      .filter((p) => p.role === 'BOWLER' || p.role === 'ALL_ROUNDER')
      .sort((a, b) => getRating(b, fmt) - getRating(a, fmt))[0];

    // 2. Par Score Estimator
    const pitchMod = nextMatch?.pitch
      ? 1 - (nextMatch.pitch.paceBonus * 0.12 + nextMatch.pitch.spinBonus * 0.1)
      : 1;
    const parScore =
      fmt === 'TEST'
        ? Math.round(335 * pitchMod)
        : fmt === 'ODI'
        ? Math.round(285 * pitchMod)
        : Math.round(172 * pitchMod);

    // 3. Left-Right Combo Balance
    const top6 = activeXI.slice(0, 6);
    const leftCount = top6.filter((p) => p.battingHand === 'LEFT_HAND').length;
    const rightCount = top6.length - leftCount;

    // 4. Death & Powerplay Specialists
    const deathBowler = squad
      .filter((p) => p.role === 'BOWLER' || p.role === 'ALL_ROUNDER')
      .sort((a, b) => (b.attributes?.deathBowling ?? 60) - (a.attributes?.deathBowling ?? 60))[0];
    const powerHitter = squad
      .filter((p) => p.role !== 'BOWLER')
      .sort(
        (a, b) =>
          (b.attributes?.powerHitting ?? 65) +
          (b.attributes?.timing ?? 65) -
          ((a.attributes?.powerHitting ?? 65) + (a.attributes?.timing ?? 65))
      )[0];

    // 5. Captaincy Rating
    const capId = career.formatSquads?.[fmt]?.captainId;
    const captain = squad.find((p) => p.id === capId) || activeXI[0];
    const capRating = captain
      ? Math.round(((captain.attributes?.leadership ?? 70) + (captain.attributes?.mentalStrength ?? 75)) / 2)
      : 72;

    // 6. Fielding & Slip Cordon Grade
    const avgField =
      activeXI.length > 0
        ? Math.round(
            activeXI.reduce(
              (s, p) => s + ((p.attributes?.fielding ?? 75) + (p.attributes?.catching ?? 75)) / 2,
              0
            ) / activeXI.length
          )
        : 75;
    const fieldGrade = avgField >= 85 ? 'A+' : avgField >= 80 ? 'A' : avgField >= 74 ? 'B+' : 'B';

    // 7. Workload & Burnout Scanner
    const highWorkload = squad
      .filter((p) => (p.workloadFatigue ?? 0) >= 65)
      .sort((a, b) => (b.workloadFatigue ?? 0) - (a.workloadFatigue ?? 0))
      .slice(0, 3);

    return {
      oppThreatBat,
      oppThreatBowl,
      parScore,
      leftCount,
      rightCount,
      deathBowler,
      powerHitter,
      captain,
      capRating,
      avgField,
      fieldGrade,
      highWorkload,
    };
  }, [career, squad, nextMatch, fmt]);

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e2733] pb-3 mb-4">
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
          <Crosshair className="w-4 h-4 text-[#e2b64a]" /> Tactical & Matchday Intelligence
        </span>
        <div className="flex items-center gap-1 bg-[#10151c] p-0.5 rounded-lg border border-[#1e2733]">
          {(['TEST', 'ODI', 'T20I'] as MatchFormat[]).map((f) => (
            <button
              key={f}
              onClick={() => setFmt(f)}
              className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded transition cursor-pointer ${
                fmt === f ? 'bg-[#e2b64a] text-[#070a0e]' : 'text-[#8b97a3] hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Par Score & Left-Right Combo */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3 space-y-2">
          <div className="text-[10px] text-[#8b97a3] uppercase font-bold flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-[#e2b64a]" /> Par Score & Balance
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-[#8b97a3]">Est. {fmt} Par:</span>
            <span className="text-base font-mono font-extrabold text-[#e2b64a]">{intel.parScore}</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#8b97a3]">Top-6 Handedness:</span>
            <span className="font-mono font-bold text-[#8fb2d9]">
              {intel.rightCount}R / {intel.leftCount}L
            </span>
          </div>
        </div>

        {/* Captaincy & Fielding Grade */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3 space-y-2">
          <div className="text-[10px] text-[#8b97a3] uppercase font-bold flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#34d399]" /> Leadership & Fielding
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#8b97a3] truncate">{intel.captain?.shortName || 'Captain'}:</span>
            <span className="font-mono font-bold text-[#ffe9a8]">LDR {intel.capRating}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#8b97a3]">Slip & Field Unit:</span>
            <span className="font-mono font-bold text-[#34d399]">
              Grade {intel.fieldGrade} ({intel.avgField})
            </span>
          </div>
        </div>

        {/* Death & Powerplay Specialists */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3 space-y-2">
          <div className="text-[10px] text-[#8b97a3] uppercase font-bold flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#e2b64a]" /> Key Specialists
          </div>
          {intel.powerHitter && (
            <button
              onClick={() => onSelectPlayer(intel.powerHitter!)}
              className="w-full flex items-center justify-between text-xs hover:text-[#ffe9a8] transition cursor-pointer"
            >
              <span className="text-[#8b97a3]">Powerplay Bat:</span>
              <span className="font-bold text-[#e8edf2]">{intel.powerHitter.shortName}</span>
            </button>
          )}
          {intel.deathBowler && (
            <button
              onClick={() => onSelectPlayer(intel.deathBowler!)}
              className="w-full flex items-center justify-between text-xs hover:text-[#ffe9a8] transition cursor-pointer"
            >
              <span className="text-[#8b97a3]">Death Bowler:</span>
              <span className="font-bold text-[#8fb2d9]">{intel.deathBowler.shortName}</span>
            </button>
          )}
        </div>

        {/* Opponent Threats / Burnout Scanner */}
        <div className="bg-[#10151c] border border-[#1e2733] rounded-xl p-3 space-y-2">
          <div className="text-[10px] text-[#8b97a3] uppercase font-bold flex items-center gap-1.5">
            {intel.highWorkload.length > 0 ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Workload Alert
              </>
            ) : (
              <>
                <Users className="w-3.5 h-3.5 text-rose-400" /> {opponentName ? `${opponentName} Threats` : 'Threat Radar'}
              </>
            )}
          </div>
          {intel.highWorkload.length > 0 ? (
            intel.highWorkload.slice(0, 2).map((p) => (
              <button
                key={p.id}
                onClick={() => onSelectPlayer(p)}
                className="w-full flex items-center justify-between text-xs text-amber-200 hover:text-white cursor-pointer"
              >
                <span>{p.shortName}</span>
                <span className="font-mono font-bold text-amber-400">
                  FATIGUE {Math.round(p.workloadFatigue ?? 0)}%
                </span>
              </button>
            ))
          ) : (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8b97a3]">Danger Bat:</span>
                <span className="font-bold text-rose-300">
                  {intel.oppThreatBat ? `${intel.oppThreatBat.shortName} (${getRating(intel.oppThreatBat, fmt)})` : 'TBD'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8b97a3]">Danger Bowl:</span>
                <span className="font-bold text-rose-300">
                  {intel.oppThreatBowl ? `${intel.oppThreatBowl.shortName} (${getRating(intel.oppThreatBowl, fmt)})` : 'TBD'}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
