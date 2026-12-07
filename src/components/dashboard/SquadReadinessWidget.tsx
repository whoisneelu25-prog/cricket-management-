import React, { useMemo, useState } from 'react';
import { ShieldCheck, Sparkles, AlertCircle, Users } from 'lucide-react';
import { MatchFormat, Player } from '../../types/cricket';

interface SquadReadinessWidgetProps {
  squad: Player[];
  onNavigateToSquad: () => void;
  onSelectPlayer: (player: Player) => void;
}

const getFormatRating = (p: Player, fmt: MatchFormat): number =>
  (fmt === 'TEST' ? p.testRating : fmt === 'ODI' ? p.odiRating : p.t20Rating) ?? 75;

export const SquadReadinessWidget: React.FC<SquadReadinessWidgetProps> = ({
  squad,
  onNavigateToSquad,
  onSelectPlayer,
}) => {
  const [format, setFormat] = useState<MatchFormat>('TEST');

  const analysis = useMemo(() => {
    const fitSquad = squad.filter((p) => !p.injuryDaysRemaining || p.injuryDaysRemaining <= 0);
    const injuredCount = squad.length - fitSquad.length;

    const batters = fitSquad.filter((p) => p.role === 'BATTER' || p.role === 'WICKETKEEPER_BATTER');
    const keepers = fitSquad.filter((p) => p.role === 'WICKETKEEPER_BATTER');
    const allRounders = fitSquad.filter((p) => p.role === 'ALL_ROUNDER');
    const pacers = fitSquad.filter(
      (p) =>
        (p.role === 'BOWLER' || p.role === 'ALL_ROUNDER') &&
        p.bowlingStyle &&
        !p.bowlingStyle.toLowerCase().includes('spin') &&
        !p.bowlingStyle.toLowerCase().includes('orthodox') &&
        !p.bowlingStyle.toLowerCase().includes('leg')
    );
    const spinners = fitSquad.filter(
      (p) =>
        (p.role === 'BOWLER' || p.role === 'ALL_ROUNDER') &&
        p.bowlingStyle &&
        (p.bowlingStyle.toLowerCase().includes('spin') ||
          p.bowlingStyle.toLowerCase().includes('orthodox') ||
          p.bowlingStyle.toLowerCase().includes('leg'))
    );

    const avgRating =
      fitSquad.length > 0
        ? Math.round(
            fitSquad
              .slice()
              .sort((a, b) => getFormatRating(b, format) - getFormatRating(a, format))
              .slice(0, 11)
              .reduce((sum, p) => sum + getFormatRating(p, format), 0) / Math.min(11, fitSquad.length)
          )
        : 0;

    const alerts: string[] = [];
    if (keepers.length === 0) alerts.push('No fit specialist wicketkeeper available');
    if (pacers.length < (format === 'TEST' ? 3 : 2)) alerts.push(`Low pace depth (${pacers.length} fit)`);
    if (spinners.length < 1) alerts.push('No fit specialist spinner');
    if (injuredCount > 0) alerts.push(`${injuredCount} squad player${injuredCount > 1 ? 's' : ''} currently injured`);

    const topProspect = fitSquad
      .filter((p) => p.age <= 21)
      .sort((a, b) => getFormatRating(b, format) - getFormatRating(a, format))[0];

    return {
      fitCount: fitSquad.length,
      batters: batters.length,
      allRounders: allRounders.length,
      pacers: pacers.length,
      spinners: spinners.length,
      avgRating,
      alerts,
      topProspect,
    };
  }, [squad, format]);

  return (
    <div className="bg-[#070a0e] border border-[#1e2733] rounded-xl p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#1e2733] pb-3 mb-4">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#e8edf2] flex items-center gap-2 font-display">
            <ShieldCheck className="w-4 h-4 text-[#16a34a]" /> Squad Readiness
          </span>
          <div className="flex items-center gap-1 bg-[#10151c] p-0.5 rounded-lg border border-[#1e2733]">
            {(['TEST', 'ODI', 'T20I'] as MatchFormat[]).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setFormat(fmt)}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded transition cursor-pointer ${
                  format === fmt
                    ? 'bg-[#e2b64a] text-[#070a0e]'
                    : 'text-[#8b97a3] hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-3">
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2 text-center">
            <div className="text-[10px] text-[#8b97a3] uppercase">Best XI</div>
            <div className="text-sm font-mono font-bold text-[#e2b64a]">{analysis.avgRating}</div>
          </div>
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2 text-center">
            <div className="text-[10px] text-[#8b97a3] uppercase">Bat/WK</div>
            <div className="text-sm font-mono font-bold text-[#e8edf2]">{analysis.batters}</div>
          </div>
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2 text-center">
            <div className="text-[10px] text-[#8b97a3] uppercase">Pace</div>
            <div className="text-sm font-mono font-bold text-[#8fb2d9]">{analysis.pacers}</div>
          </div>
          <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2 text-center">
            <div className="text-[10px] text-[#8b97a3] uppercase">Spin</div>
            <div className="text-sm font-mono font-bold text-[#34d399]">{analysis.spinners}</div>
          </div>
        </div>

        {analysis.alerts.length > 0 && (
          <div className="space-y-1.5 mb-3">
            {analysis.alerts.slice(0, 2).map((alert, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span>{alert}</span>
              </div>
            ))}
          </div>
        )}

        {analysis.topProspect && (
          <button
            onClick={() => onSelectPlayer(analysis.topProspect!)}
            className="w-full text-left bg-[#10151c] hover:bg-[#151c26] border border-[#1e2733] hover:border-[#e2b64a]/40 rounded-xl p-2.5 flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#e2b64a]" />
              <div>
                <div className="text-[10px] text-[#8b97a3] uppercase">Top New-Gen Prospect</div>
                <div className="text-xs font-bold text-[#e8edf2]">
                  {analysis.topProspect.shortName} ({analysis.topProspect.age}y)
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#e2b64a]">
              OVR {getFormatRating(analysis.topProspect, format)}
            </span>
          </button>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[#1e2733] flex items-center justify-between">
        <span className="text-[11px] text-[#8b97a3] flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" /> {analysis.fitCount} fit players
        </span>
        <button
          onClick={onNavigateToSquad}
          className="text-[11px] text-[#e2b64a] hover:text-[#ffe9a8] font-bold cursor-pointer font-display"
        >
          Manage Squad →
        </button>
      </div>
    </div>
  );
};
