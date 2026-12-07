import React, { useMemo, useState } from 'react';
import {
  Play,
  PlusCircle,
  Zap,
  Calendar,
  MapPin,
  Shield,
  ChevronRight,
  Trophy,
} from 'lucide-react';
import { CareerSave } from '../../types/cricket';
import { INTERNATIONAL_TEAMS } from '../../data/teams';
import { CountryFlag } from '../common/CountryFlag';
import { isTerminalMatchStatus } from '../../engine/matchEngine';

interface MainMenuProps {
  onNewCareer: () => void;
  onContinueCareer: () => void;
  onQuickMatch: () => void;
  savedCareer: CareerSave | null;
}

const MENU_STADIUMS = [
  {
    id: 'chepauk-night',
    src: '/assets/stadiums/chepauk-night.jpg',
    label: 'M. A. Chidambaram Stadium, Chennai',
    tag: 'Floodlights',
  },
  {
    id: 'jaitley-night',
    src: '/assets/stadiums/jaitley-night.jpg',
    label: 'Arun Jaitley Stadium, New Delhi',
    tag: 'Night Session',
  },
  {
    id: 'lords-day',
    src: '/assets/stadiums/lords-day.jpg',
    label: "Lord's Cricket Ground, London",
    tag: 'Day Test',
  },
] as const;

export const MainMenu: React.FC<MainMenuProps> = ({
  onNewCareer,
  onContinueCareer,
  onQuickMatch,
  savedCareer,
}) => {
  const [stadiumIdx, setStadiumIdx] = useState(0);
  const currentStadium = MENU_STADIUMS[stadiumIdx];

  const careerMeta = useMemo(() => {
    if (!savedCareer) return null;
    const team = INTERNATIONAL_TEAMS.find((t) => t.id === savedCareer.selectedTeamId);
    const completed = (savedCareer.fixtures || []).filter((f) =>
      isTerminalMatchStatus(f.status)
    );
    const userCompleted = completed.filter(
      (f) =>
        f.homeTeamId === savedCareer.selectedTeamId ||
        f.awayTeamId === savedCareer.selectedTeamId
    );
    const wins = userCompleted.filter(
      (f) => f.winnerTeamId === savedCareer.selectedTeamId
    ).length;
    const nextMatch = (savedCareer.fixtures || []).find(
      (f) =>
        !isTerminalMatchStatus(f.status) &&
        (f.homeTeamId === savedCareer.selectedTeamId ||
          f.awayTeamId === savedCareer.selectedTeamId)
    );

    return {
      team,
      played: userCompleted.length,
      wins,
      nextMatch,
    };
  }, [savedCareer]);

  return (
    <div className="min-h-screen bg-[#000000] text-[#e8edf2] flex flex-col justify-between relative overflow-hidden select-none">
      {/* Real Floodlit Stadium Photograph Backdrop */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          key={currentStadium.id}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700"
          style={{
            backgroundImage: `url(${currentStadium.src})`,
            opacity: 0.42,
          }}
        />
        {/* Crisp Editorial Scrim (preserves stadium lights & stands while keeping typography sharp) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(0,0,0,0.92) 0%, rgba(7,10,14,0.78) 48%, rgba(7,10,14,0.48) 100%), linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.18) 38%, rgba(0,0,0,0.90) 100%)',
          }}
        />
      </div>

      {/* Top Broadcast Navigation Header */}
      <header className="relative z-10 border-b border-[#1e2733]/80 bg-[#070a0e]/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ffe9a8] to-[#e0ab3a] flex items-center justify-center font-black text-[#070a0e] text-sm tracking-tight shadow-md">
              ICM
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-[#e2b64a] block leading-none">
                The Dugout Edition
              </span>
              <span className="text-sm sm:text-base font-black text-[#e8edf2] tracking-wide uppercase font-display">
                Cricket Manager 2026
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Venue Backdrop Switcher */}
            <div className="hidden md:flex items-center gap-1 bg-[#070a0e]/90 border border-[#1e2733] rounded-lg p-1">
              {MENU_STADIUMS.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setStadiumIdx(idx)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold transition cursor-pointer ${
                    stadiumIdx === idx
                      ? 'bg-[#e2b64a] text-[#070a0e]'
                      : 'text-[#8b97a3] hover:text-[#e8edf2]'
                  }`}
                >
                  {s.tag}
                </button>
              ))}
            </div>

            <span className="bg-[#10151c] border border-[#1e2733] px-3 py-1.5 rounded-lg text-[11px] font-mono text-[#8fb2d9] font-bold">
              TEST • ODI • T20I
            </span>
          </div>
        </div>
      </header>

      {/* Main Front Screen Content */}
      <main className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-6 sm:px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Title & Primary Entry Actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded bg-[#070a0e]/90 border border-[#e2b64a]/35 text-[11px] font-mono uppercase tracking-[0.18em] text-[#ffe9a8]">
              <span>12 ICC Full Members</span>
              <span className="text-[#8b97a3]">/</span>
              <span>International Career Simulation</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.04] uppercase text-[#e8edf2] font-display">
              Command The Crease.
              <br />
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(90deg, #ffe9a8 0%, #e2b64a 65%, #e0ab3a 100%)',
                }}
              >
                Own Every Session.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#c3ccd6] max-w-xl leading-relaxed">
              Take charge of a national board from dressing-room selection to World Championship finals. Manage multi-format squads, nurture new-gen academy prospects, read pitch and weather reports, and control every tactical over.
            </p>

            {/* Primary CTA Stack */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              {savedCareer ? (
                <button
                  onClick={onContinueCareer}
                  className="btn-gold px-7 py-3.5 rounded-xl text-sm tracking-wide uppercase flex items-center gap-2.5 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Continue Career ({savedCareer.selectedTeamId})</span>
                </button>
              ) : (
                <button
                  onClick={onNewCareer}
                  className="btn-gold px-7 py-3.5 rounded-xl text-sm tracking-wide uppercase flex items-center gap-2.5 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Start New Career</span>
                </button>
              )}

              {savedCareer && (
                <button
                  onClick={onNewCareer}
                  className="bg-[#070a0e]/90 hover:bg-[#10151c] text-[#e8edf2] border border-[#33404f] hover:border-[#e2b64a]/60 font-bold text-sm px-6 py-3.5 rounded-xl transition cursor-pointer flex items-center gap-2.5"
                >
                  <PlusCircle className="w-4 h-4 text-[#e2b64a]" />
                  <span>New Career</span>
                </button>
              )}

              <button
                onClick={onQuickMatch}
                className="bg-[#070a0e]/90 hover:bg-[#10151c] text-[#8fb2d9] hover:text-[#e8edf2] border border-[#1e2733] hover:border-[#8fb2d9]/50 font-bold text-sm px-5 py-3.5 rounded-xl transition cursor-pointer flex items-center gap-2.5"
              >
                <Zap className="w-4 h-4 text-[#8fb2d9]" />
                <span>Quick Exhibition</span>
              </button>
            </div>
          </div>

          {/* Right Column: Active Career Card OR Format Overview Panel */}
          <div className="lg:col-span-5">
            {savedCareer && careerMeta ? (
              <div className="bg-[#070a0e]/90 backdrop-blur-md border border-[#1e2733] rounded-xl overflow-hidden shadow-2xl">
                <div className="px-5 py-3.5 bg-[#10151c]/90 border-b border-[#1e2733] flex items-center justify-between">
                  <span className="dugout-kicker">Active Save File</span>
                  <span className="text-[11px] font-mono text-[#8fb2d9]">
                    {savedCareer.currentDate}
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      <CountryFlag
                        countryCode={careerMeta.team?.code || savedCareer.selectedTeamId}
                        size="lg"
                        className="border border-[#33404f]"
                      />
                      <div>
                        <h2 className="text-lg font-black text-[#e8edf2] leading-tight font-display">
                          {careerMeta.team?.name || savedCareer.selectedTeamId}
                        </h2>
                        <span className="text-xs text-[#8b97a3]">
                          Head Coach:{' '}
                          <strong className="text-[#ffe9a8]">{savedCareer.manager.name}</strong>
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-1 rounded bg-[#10151c] border border-[#1e2733] text-[#e2b64a]">
                      {savedCareer.manager.difficulty}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2.5 text-center">
                      <div className="text-[10px] text-[#8b97a3] uppercase">Played</div>
                      <div className="text-base font-mono font-bold text-[#e8edf2]">
                        {careerMeta.played}
                      </div>
                    </div>
                    <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2.5 text-center">
                      <div className="text-[10px] text-[#8b97a3] uppercase">Wins</div>
                      <div className="text-base font-mono font-bold text-[#3fca86]">
                        {careerMeta.wins}
                      </div>
                    </div>
                    <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-2.5 text-center">
                      <div className="text-[10px] text-[#8b97a3] uppercase">Tours</div>
                      <div className="text-base font-mono font-bold text-[#e2b64a]">
                        {savedCareer.tours?.length || 0}
                      </div>
                    </div>
                  </div>

                  {careerMeta.nextMatch && (
                    <div className="bg-[#10151c] border border-[#1e2733] rounded-lg px-3.5 py-2.5 flex items-center justify-between text-xs">
                      <span className="text-[#8b97a3] flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#e2b64a]" /> Next Fixture
                      </span>
                      <span className="font-mono font-bold text-[#e8edf2]">
                        {careerMeta.nextMatch.format}{' '}
                        {careerMeta.nextMatch.homeTeamId === savedCareer.selectedTeamId
                          ? `vs ${careerMeta.nextMatch.awayTeamId}`
                          : `@ ${careerMeta.nextMatch.homeTeamId}`}
                      </span>
                    </div>
                  )}

                  <button
                    onClick={onContinueCareer}
                    className="w-full py-3 rounded-lg bg-[#10151c] hover:bg-[#161e28] border border-[#e2b64a]/40 hover:border-[#e2b64a] text-[#ffe9a8] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <span>Enter Dugout</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[#070a0e]/90 backdrop-blur-md border border-[#1e2733] rounded-xl overflow-hidden shadow-2xl">
                <div className="px-5 py-3.5 bg-[#10151c]/90 border-b border-[#1e2733] flex items-center justify-between">
                  <span className="dugout-kicker">Season Architecture</span>
                  <Trophy className="w-4 h-4 text-[#e2b64a]" />
                </div>

                <div className="p-5 space-y-3">
                  <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-3.5 flex items-start gap-3">
                    <Shield className="w-4 h-4 text-[#e2b64a] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#e8edf2]">
                        Multi-Format National Squads
                      </div>
                      <p className="text-[11px] text-[#8b97a3] mt-0.5">
                        Separate captains, lineups, tactical plans, and 20 new-gen academy prospects per country.
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-3.5 flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[#8fb2d9] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#e8edf2]">
                        World Championships & Tours
                      </div>
                      <p className="text-[11px] text-[#8b97a3] mt-0.5">
                        Full bilateral series, World Test Championship cycles, ODI & T20 World Cups.
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#10151c] border border-[#1e2733] rounded-lg p-3.5 flex items-start gap-3">
                    <Zap className="w-4 h-4 text-[#3fca86] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#e8edf2]">
                        Live Conditions & Form Decline
                      </div>
                      <p className="text-[11px] text-[#8b97a3] mt-0.5">
                        Pitch wear, dew, workload fatigue, age 35+ transition, and form-based player curves.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Broadcast Strip */}
      <footer className="relative z-10 border-t border-[#1e2733]/80 bg-[#070a0e]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8b97a3]">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#e2b64a]" />
            <span>
              Backdrop: <strong className="text-[#e8edf2]">{currentStadium.label}</strong>
            </span>
          </div>
          <div className="font-mono text-[11px] text-[#8b97a3]">
            World Test Championship • ODI & T20 World Cups
          </div>
        </div>
      </footer>
    </div>
  );
};
