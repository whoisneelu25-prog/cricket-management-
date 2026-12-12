import React, { useMemo, useState } from 'react';
import { Sparkles, ArrowUpRight, UserPlus, Award, Users } from 'lucide-react';
import { CareerSave, MatchFormat, Player } from '../../types/cricket';
import { getEffectivePlayersByCountry } from '../../data/squads';

interface DomesticYouthViewProps {
  career: CareerSave;
  onPromoteToInternational: (player: Player, format: MatchFormat) => void;
  onSelectPlayer: (player: Player) => void;
  onNavigateToSquad: () => void;
}

export const DomesticYouthView: React.FC<DomesticYouthViewProps> = ({
  career,
  onPromoteToInternational,
  onSelectPlayer,
  onNavigateToSquad,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<MatchFormat>('ODI');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');

  const { prospects, inSquadIds } = useMemo(() => {
    const allCountry = getEffectivePlayersByCountry(career.selectedTeamId, career, true);
    const formatCfg = career.formatSquads?.[selectedFormat];
    const squadSet = new Set<string>(formatCfg?.squadPlayerIds || []);

    // Domestic & Youth pool: all new-gen academy players (PLY_ACAD_) + any U-23 players
    const pool = allCountry.filter(
      (p) => p.id.startsWith('PLY_ACAD_') || p.age <= 23
    );

    const filtered = pool
      .filter((p) => roleFilter === 'ALL' || p.role === roleFilter)
      .sort((a, b) => {
        const ra = selectedFormat === 'TEST' ? a.testRating : selectedFormat === 'ODI' ? a.odiRating : a.t20Rating;
        const rb = selectedFormat === 'TEST' ? b.testRating : selectedFormat === 'ODI' ? b.odiRating : b.t20Rating;
        return rb - ra;
      });

    return { prospects: filtered, inSquadIds: squadSet };
  }, [career, selectedFormat, roleFilter]);

  const getDomesticMetrics = (p: Player, fmt: MatchFormat) => {
    // Deterministic realistic domestic cricket stats tailored per format (First-Class / List-A / Domestic T20)
    const seed = p.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const isBowler = p.role === 'BOWLER';
    const isAR = p.role === 'ALL_ROUNDER';
    const tech = p.attributes?.technique ?? 75;
    const cons = p.attributes?.consistency ?? 75;
    const pwr = p.attributes?.powerHitting ?? 75;
    const ctrl = p.attributes?.control ?? 75;

    if (fmt === 'TEST') {
      // First-Class (4-day) stats
      const matches = 14 + (p.age - 18) * 8 + (seed % 10);
      const runs = isBowler
        ? Math.round(matches * (11 + (seed % 8)))
        : Math.round(matches * (54 + (tech - 65) * 1.4));
      const avg = isBowler ? (15.4 + (seed % 7)).toFixed(1) : (41.2 + (cons - 65) * 0.7).toFixed(1);
      const sr = isBowler ? (44 + (seed % 10)).toFixed(1) : (52 + (pwr - 65) * 0.4).toFixed(1);
      const wickets = isBowler || isAR ? Math.round(matches * (isBowler ? 3.2 : 1.4)) : 0;
      const econ = isBowler || isAR ? (2.85 + (100 - ctrl) * 0.03).toFixed(2) : '-';
      return { matches, runs, avg, sr, wickets, econ, label: 'First-Class' };
    }

    if (fmt === 'ODI') {
      // List-A (50-over) stats
      const matches = 16 + (p.age - 18) * 9 + (seed % 12);
      const runs = isBowler
        ? Math.round(matches * (7 + (seed % 6)))
        : Math.round(matches * (34 + (tech - 65) * 0.95));
      const avg = isBowler ? (12.8 + (seed % 6)).toFixed(1) : (37.8 + (cons - 65) * 0.6).toFixed(1);
      const sr = isBowler ? (74 + (seed % 12)).toFixed(1) : (88 + (pwr - 65) * 0.65).toFixed(1);
      const wickets = isBowler || isAR ? Math.round(matches * (isBowler ? 1.65 : 0.85)) : 0;
      const econ = isBowler || isAR ? (4.65 + (100 - ctrl) * 0.04).toFixed(2) : '-';
      return { matches, runs, avg, sr, wickets, econ, label: 'List-A' };
    }

    // Domestic T20 stats
    const matches = 20 + (p.age - 18) * 11 + (seed % 15);
    const runs = isBowler
      ? Math.round(matches * (4 + (seed % 5)))
      : Math.round(matches * (24 + (pwr - 65) * 0.7));
    const avg = isBowler ? (9.5 + (seed % 5)).toFixed(1) : (27.4 + (cons - 65) * 0.45).toFixed(1);
    const sr = isBowler ? (112 + (seed % 18)).toFixed(1) : (136 + (pwr - 65) * 1.1).toFixed(1);
    const wickets = isBowler || isAR ? Math.round(matches * (isBowler ? 1.25 : 0.65)) : 0;
    const econ = isBowler || isAR ? (7.15 + (100 - ctrl) * 0.06).toFixed(2) : '-';
    return { matches, runs, avg, sr, wickets, econ, label: 'Domestic T20' };
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-10 text-[#e8edf2] select-none">
      {/* Header */}
      <div className="bg-[#070a0e] border border-[#1e2733] border-t-2 border-t-[#e2b64a] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="dugout-kicker flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> National Cricket Academy & Domestic Circuit
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[#e8edf2] mt-1 font-display">
            Domestic & Youth Prospects ({prospects.length})
          </h1>
          <p className="text-xs text-[#8b97a3] mt-1">
            Scout domestic performers, review their First-Class / List-A / T20 stats, and promote them directly to your international squad.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[#10151c] p-1 rounded-lg border border-[#1e2733]">
            {(['TEST', 'ODI', 'T20I'] as MatchFormat[]).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setSelectedFormat(fmt)}
                className={`px-3 py-1 text-xs font-mono font-bold rounded transition cursor-pointer ${
                  selectedFormat === fmt
                    ? 'bg-[#e2b64a] text-[#070a0e]'
                    : 'text-[#8b97a3] hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <button
            onClick={onNavigateToSquad}
            className="bg-[#10151c] hover:bg-[#161e28] border border-[#1e2733] hover:border-[#e2b64a]/50 text-[#ffe9a8] text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer transition"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Open Squad Management</span>
          </button>
        </div>
      </div>

      {/* Role Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'ALL', label: 'All Roles' },
          { id: 'BATTER', label: 'Batters' },
          { id: 'BOWLER', label: 'Bowlers' },
          { id: 'ALL_ROUNDER', label: 'All-Rounders' },
          { id: 'WICKETKEEPER_BATTER', label: 'Wicketkeepers' },
        ].map((r) => (
          <button
            key={r.id}
            onClick={() => setRoleFilter(r.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
              roleFilter === r.id
                ? 'bg-[#e2b64a]/15 border-[#e2b64a] text-[#ffe9a8]'
                : 'bg-[#070a0e] border-[#1e2733] text-[#8b97a3] hover:text-white'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Prospects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prospects.map((p) => {
          const dom = getDomesticMetrics(p, selectedFormat);
          const rating =
            selectedFormat === 'TEST'
              ? p.testRating
              : selectedFormat === 'ODI'
              ? p.odiRating
              : p.t20Rating;
          const isPromoted = inSquadIds.has(p.id);

          return (
            <div
              key={p.id}
              className="bg-[#070a0e] border border-[#1e2733] hover:border-[#33404f] rounded-xl p-4 flex flex-col justify-between transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <button
                    onClick={() => onSelectPlayer(p)}
                    className="text-left group cursor-pointer"
                  >
                    <div className="text-sm font-black text-[#e8edf2] group-hover:text-[#ffe9a8] transition flex items-center gap-1">
                      <span>{p.name}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                    </div>
                    <div className="text-[11px] text-[#8b97a3] mt-0.5">
                      {p.role.replace(/_/g, ' ')} • {p.age} yrs
                    </div>
                  </button>

                  <div className="text-right">
                    <span className="text-xs font-mono font-extrabold px-2 py-0.5 rounded bg-[#10151c] border border-[#e2b64a]/40 text-[#e2b64a]">
                      OVR {rating}
                    </span>
                    <div className="text-[10px] font-mono text-[#3fca86] mt-1">
                      POT {p.potential ?? 90}
                    </div>
                  </div>
                </div>

                {/* Format-Specific Domestic Stats */}
                <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2.5 grid grid-cols-5 gap-1.5 text-center mb-3">
                  <div>
                    <div className="text-[9px] text-[#8b97a3] uppercase">Mat</div>
                    <div className="text-xs font-mono font-bold text-[#e8edf2]">{dom.matches}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[#8b97a3] uppercase">Runs</div>
                    <div className="text-xs font-mono font-bold text-[#ffe9a8]">{dom.runs}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[#8b97a3] uppercase">Avg</div>
                    <div className="text-xs font-mono font-bold text-[#8fb2d9]">{dom.avg}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[#8b97a3] uppercase">SR</div>
                    <div className="text-xs font-mono font-bold text-[#e2b64a]">{dom.sr}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[#8b97a3] uppercase">Wkts</div>
                    <div className="text-xs font-mono font-bold text-[#3fca86]">{dom.wickets}</div>
                  </div>
                </div>
              </div>

              {isPromoted ? (
                <button
                  onClick={onNavigateToSquad}
                  className="w-full py-2 rounded-lg bg-[#0e2c1d] border border-[#3fca86]/40 text-[#3fca86] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>In {selectedFormat} Squad — Manage XI</span>
                </button>
              ) : (
                <button
                  onClick={() => onPromoteToInternational(p, selectedFormat)}
                  className="btn-gold w-full py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Promote to {selectedFormat} Squad</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
