import React, { useState } from 'react';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Zap,
  UserCheck,
} from 'lucide-react';
import { MatchFormat, CareerSave } from '../../types/cricket';
import { INTERNATIONAL_TEAMS, CORE_12_TEAMS } from '../../data/teams';
import { CoachPreset, FAMOUS_COACH_PRESETS } from '../../data/coaches';
import { createNewCareerSave } from '../../store/careerStore';
import { CountryFlag } from '../common/CountryFlag';

interface NewCareerWizardProps {
  onStartCareer: (newSave: CareerSave) => void;
  onCancel: () => void;
}

export const NewCareerWizard: React.FC<NewCareerWizardProps> = ({ onStartCareer, onCancel }) => {
  const [step, setStep] = useState<number>(1);

  const [selectedCoachId, setSelectedCoachId] = useState<string>('gambhir');
  const [managerName, setManagerName] = useState('Gautam Gambhir');
  const [nationality, setNationality] = useState('India');
  const [preferredFormat, setPreferredFormat] = useState<MatchFormat>('T20I');
  const [coachingExp, setCoachingExp] = useState<
    'CLUB' | 'DOMESTIC' | 'INTERNATIONAL' | 'FRANCHISE' | 'ACADEMY'
  >('FRANCHISE');
  const [managementStyle, setManagementStyle] = useState<
    'TACTICAL' | 'MAN_MANAGER' | 'AGGRESSIVE' | 'ANALYTICAL' | 'FITNESS' | 'DISCIPLINARIAN'
  >('AGGRESSIVE');
  const [coachPerk, setCoachPerk] = useState(
    'High-Pressure Intent: +12% boundary hitting under pressure'
  );

  const [selectedCountryId, setSelectedCountryId] = useState('IND');
  const [difficulty, setDifficulty] = useState<'BEGINNER' | 'NORMAL' | 'PROFESSIONAL' | 'EXPERT'>(
    'NORMAL'
  );
  const [enableNewGenPlayers, setEnableNewGenPlayers] = useState<boolean>(true);

  const selectedTeam =
    INTERNATIONAL_TEAMS.find((t) => t.id === selectedCountryId) || INTERNATIONAL_TEAMS[0];

  const handleSelectPreset = (preset: CoachPreset) => {
    setSelectedCoachId(preset.id);
    setManagerName(preset.name);
    setNationality(preset.nationality);
    setPreferredFormat(preset.preferredFormat);
    setCoachingExp(preset.coachingExp);
    setManagementStyle(preset.managementStyle);
    setCoachPerk(`${preset.perkTitle}: ${preset.perkDescription}`);
    if (preset.countryId && INTERNATIONAL_TEAMS.some((t) => t.id === preset.countryId)) {
      setSelectedCountryId(preset.countryId);
    }
  };

  const handleSelectCustom = () => {
    setSelectedCoachId('custom');
    setManagerName('Head Coach');
    setCoachPerk('Custom Tactical Balance: Flexible adaptation across all formats');
  };

  const handleFinish = () => {
    const initialSave = createNewCareerSave(
      managerName || 'Head Coach',
      selectedCountryId,
      preferredFormat,
      coachingExp,
      managementStyle,
      selectedCoachId,
      coachPerk
    );

    initialSave.saveName = `${selectedTeam.name} Career (${managerName})`;
    initialSave.manager.difficulty = difficulty;
    initialSave.manager.nationality = nationality || selectedTeam.name;
    initialSave.enableNewGenPlayers = enableNewGenPlayers;
    if (!enableNewGenPlayers) {
      initialSave.emergingPlayers = [];
    }

    onStartCareer(initialSave);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#e8edf2] flex flex-col justify-center items-center p-4 sm:p-6 select-none relative overflow-hidden">
      {/* Subtle Stadium Floodlight Backdrop */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url(/assets/stadiums/jaitley-night.jpg)',
            opacity: 0.25,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(7,10,14,0.68) 0%, rgba(0,0,0,0.95) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-4xl bg-[#070a0e]/95 backdrop-blur-md border border-[#1e2733] rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-[#10151c] border-b border-[#1e2733] p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#ffe9a8] to-[#e0ab3a] flex items-center justify-center font-black text-[#070a0e] text-xs shadow">
              ICM
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#e2b64a] block">
                New International Career • Step {step} of 3
              </span>
              <h1 className="text-lg sm:text-xl font-black text-[#e8edf2] mt-0.5 font-display">
                {step === 1 && 'Choose Your Head Coach & Philosophy'}
                {step === 2 && 'Select Your National Team'}
                {step === 3 && 'Career Difficulty & Launch'}
              </h1>
            </div>
          </div>

          <button
            onClick={onCancel}
            className="text-xs text-[#8b97a3] hover:text-[#e8edf2] px-3 py-1.5 rounded-lg bg-[#070a0e] hover:bg-[#18202c] border border-[#1e2733] transition cursor-pointer"
          >
            Cancel
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full bg-[#000000] h-1 flex">
          <div
            className="bg-gradient-to-r from-[#ffe9a8] to-[#e0ab3a] h-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-6 flex-1 overflow-y-auto max-h-[72vh]">
          {/* STEP 1: COACH PRESETS */}
          {step === 1 && (
            <div className="space-y-6 text-xs">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#e8edf2] uppercase tracking-wider flex items-center gap-1.5 font-display">
                    <Sparkles className="w-3.5 h-3.5 text-[#e2b64a]" />
                    Select Head Coach Preset or Create Custom
                  </span>
                  <span className="text-[11px] text-[#e2b64a] font-mono">
                    {selectedCoachId === 'custom' ? 'Custom Coach' : 'Legend Preset'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {FAMOUS_COACH_PRESETS.map((preset) => {
                    const isSelected = selectedCoachId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-[#151b24] border-[#e2b64a] shadow-lg ring-1 ring-[#e2b64a]/60'
                            : 'bg-[#10151c] border-[#1e2733] hover:border-[#33404f] hover:bg-[#141b24]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <CountryFlag countryCode={preset.countryId} size="sm" />
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#070a0e] text-[#e2b64a] border border-[#e2b64a]/30 font-bold">
                              {preset.preferredFormat}
                            </span>
                          </div>
                          <h3 className="font-bold text-[#e8edf2] text-sm leading-snug">
                            {preset.name}
                          </h3>
                          <p className="text-[10px] text-[#8b97a3] font-medium mt-0.5">
                            {preset.tagline}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-[#1e2733]">
                          <span className="text-[9px] uppercase font-bold text-[#e2b64a] block tracking-wider">
                            Perk: {preset.perkTitle}
                          </span>
                          <span className="text-[10px] text-[#8b97a3] block mt-0.5 line-clamp-2">
                            {preset.perkDescription}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  <div
                    onClick={handleSelectCustom}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      selectedCoachId === 'custom'
                        ? 'bg-[#151b24] border-[#e2b64a] shadow-lg ring-1 ring-[#e2b64a]/60'
                        : 'bg-[#10151c] border-[#1e2733] hover:border-[#33404f] hover:bg-[#141b24]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <UserCheck className="w-4 h-4 text-[#8fb2d9]" />
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#070a0e] text-[#8fb2d9] border border-[#1e2733] font-bold">
                          CUSTOM
                        </span>
                      </div>
                      <h3 className="font-bold text-[#e8edf2] text-sm leading-snug">
                        Custom Head Coach
                      </h3>
                      <p className="text-[10px] text-[#8b97a3] font-medium mt-0.5">
                        Design your own profile & philosophy
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#1e2733]">
                      <span className="text-[9px] uppercase font-bold text-[#8fb2d9] block tracking-wider">
                        Personalized Strategy
                      </span>
                      <span className="text-[10px] text-[#8b97a3] block mt-0.5">
                        Customize name, experience, nationality & philosophy below.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Coach Customization Details Panel */}
              <div className="bg-[#10151c] border border-[#1e2733] p-4 sm:p-5 rounded-xl space-y-4">
                <span className="text-xs font-bold text-[#e8edf2] uppercase tracking-wider block font-display">
                  Coach Details & Tactical Philosophy
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#c3ccd6] font-semibold block mb-1">
                      Head Coach Name
                    </label>
                    <input
                      type="text"
                      disabled={selectedCoachId !== 'custom'}
                      value={managerName}
                      onChange={(e) => setManagerName(e.target.value)}
                      placeholder="Enter manager name..."
                      className="w-full bg-[#070a0e] border border-[#1e2733] rounded-lg p-2.5 text-sm text-[#e8edf2] focus:border-[#e2b64a] focus:outline-hidden disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="text-[#c3ccd6] font-semibold block mb-1">Nationality</label>
                    <input
                      type="text"
                      disabled={selectedCoachId !== 'custom'}
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full bg-[#070a0e] border border-[#1e2733] rounded-lg p-2.5 text-sm text-[#e8edf2] focus:border-[#e2b64a] focus:outline-hidden disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[#c3ccd6] font-semibold block mb-1">
                      Preferred Cricket Format
                    </label>
                    <select
                      disabled={selectedCoachId !== 'custom'}
                      value={preferredFormat}
                      onChange={(e) => setPreferredFormat(e.target.value as MatchFormat)}
                      className="w-full bg-[#070a0e] border border-[#1e2733] rounded-lg p-2 text-[#e8edf2] focus:border-[#e2b64a] text-xs disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <option value="T20I">Twenty20 International (T20I)</option>
                      <option value="ODI">One Day International (ODI)</option>
                      <option value="TEST">Test Cricket (5-Day)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[#c3ccd6] font-semibold block mb-1">
                      Coaching Background
                    </label>
                    <select
                      disabled={selectedCoachId !== 'custom'}
                      value={coachingExp}
                      onChange={(e) => setCoachingExp(e.target.value as any)}
                      className="w-full bg-[#070a0e] border border-[#1e2733] rounded-lg p-2 text-[#e8edf2] focus:border-[#e2b64a] text-xs disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <option value="INTERNATIONAL">Former International Player / Legend</option>
                      <option value="FRANCHISE">Global Franchise Tournament Champion</option>
                      <option value="DOMESTIC">First-Class Domestic Championship Coach</option>
                      <option value="ACADEMY">National High Performance Academy Director</option>
                      <option value="CLUB">Rising Tactical Specialist</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[#c3ccd6] font-semibold block mb-1">
                      Management Philosophy
                    </label>
                    <select
                      disabled={selectedCoachId !== 'custom'}
                      value={managementStyle}
                      onChange={(e) => setManagementStyle(e.target.value as any)}
                      className="w-full bg-[#070a0e] border border-[#1e2733] rounded-lg p-2 text-[#e8edf2] focus:border-[#e2b64a] text-xs disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <option value="AGGRESSIVE">Aggressive & Fearless (Bazball Style)</option>
                      <option value="TACTICAL">Tactical & Strategic Planning</option>
                      <option value="MAN_MANAGER">Player Morale & Leadership Focused</option>
                      <option value="ANALYTICAL">Data-Driven & Analytics Focus</option>
                      <option value="FITNESS">Elite Conditioning & High Work Ethic</option>
                      <option value="DISCIPLINARIAN">Strict Technical Discipline</option>
                    </select>
                  </div>
                </div>

                <div className="bg-[#070a0e] border border-[#e2b64a]/30 p-3 rounded-lg flex items-center space-x-3">
                  <div className="w-8 h-8 rounded bg-[#2c2412] border border-[#e2b64a]/40 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-[#e2b64a]" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#e2b64a] tracking-wider block">
                      Active Coach Perk Bonus
                    </span>
                    <span className="text-xs text-[#c3ccd6] font-medium">{coachPerk}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: NATION SELECTION */}
          {step === 2 && (
            <div className="space-y-4">
              <span className="text-xs text-[#8b97a3] block">
                Select from the 12 elite Full Member ICC nations to manage:
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-80 overflow-y-auto pr-1">
                {CORE_12_TEAMS.map((team) => {
                  const isSelected = selectedCountryId === team.id;

                  return (
                    <div
                      key={team.id}
                      onClick={() => setSelectedCountryId(team.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#151b24] border-[#e2b64a] shadow-lg ring-1 ring-[#e2b64a]/60'
                          : 'bg-[#10151c] border-[#1e2733] hover:border-[#33404f] hover:bg-[#141b24]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <CountryFlag countryCode={team.code} size="md" />
                        <span className="text-[10px] font-mono text-[#e2b64a] font-bold bg-[#070a0e] px-1.5 py-0.5 rounded border border-[#1e2733]">
                          #{team.worldRankings.T20I} T20
                        </span>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-[#e8edf2] leading-tight">
                          {team.name}
                        </h3>
                        <span className="text-[10px] text-[#8b97a3] font-mono mt-0.5 block">
                          Test #{team.worldRankings.TEST} • ODI #{team.worldRankings.ODI}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-[#10151c] border border-[#1e2733] p-4 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#8b97a3] block">
                    Selected Nation Profile
                  </span>
                  <h4 className="text-sm font-bold text-[#e8edf2] mt-1 flex items-center gap-2">
                    <CountryFlag countryCode={selectedTeam.code} size="sm" />
                    <span>{selectedTeam.name}</span>
                  </h4>
                  <p className="text-[11px] text-[#c3ccd6] mt-1">
                    Major Honours: {selectedTeam.historicalAchievements.slice(0, 2).join(' • ')}
                  </p>
                </div>

                <div className="text-right font-mono">
                  <span className="text-[#e2b64a] font-bold block text-sm">
                    {selectedTeam.ratingPoints.T20I} Rating Points
                  </span>
                  <span className="text-[#8b97a3] text-[10px]">
                    ICC Rank: #{selectedTeam.worldRankings.TEST} Test
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: DIFFICULTY & LAUNCH */}
          {step === 3 && (
            <div className="space-y-4 text-xs">
              <span className="text-[#8b97a3] block">
                Choose your career difficulty setting:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'BEGINNER',
                    title: 'Beginner',
                    desc: 'Forgiving board confidence, high player fitness recovery, relaxed tournament targets.',
                  },
                  {
                    id: 'NORMAL',
                    title: 'Normal (Standard)',
                    desc: 'Balanced opposition tactical AI, standard board expectations, realistic fatigue.',
                  },
                  {
                    id: 'PROFESSIONAL',
                    title: 'Professional',
                    desc: 'Aggressive opponent captaincy, strict board review, demanding series targets.',
                  },
                  {
                    id: 'EXPERT',
                    title: 'Expert (Hardcore)',
                    desc: 'Unforgiving board scrutiny, relentless opposition bowlers, intense injury risk.',
                  },
                ].map((diff) => (
                  <div
                    key={diff.id}
                    onClick={() => setDifficulty(diff.id as any)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      difficulty === diff.id
                        ? 'bg-[#151b24] border-[#e2b64a] shadow-md ring-1 ring-[#e2b64a]/60'
                        : 'bg-[#10151c] border-[#1e2733] hover:border-[#33404f]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-[#e8edf2]">{diff.title}</h4>
                      {difficulty === diff.id && <Check className="w-4 h-4 text-[#e2b64a]" />}
                    </div>
                    <p className="text-[11px] text-[#8b97a3] leading-relaxed">{diff.desc}</p>
                  </div>
                ))}
              </div>

              <div className="bg-[#10151c] border border-[#1e2733] p-4 rounded-xl flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-[#e8edf2] text-xs">
                    New-Gen Academy Players
                  </h4>
                  <p className="text-[11px] text-[#8b97a3] mt-0.5">
                    Generate new young prospects each season with unique nationality-based names.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnableNewGenPlayers((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold border transition cursor-pointer shrink-0 ${
                    enableNewGenPlayers
                      ? 'bg-[#e2b64a]/15 border-[#e2b64a] text-[#ffe9a8]'
                      : 'bg-[#070a0e] border-[#1e2733] text-[#8b97a3]'
                  }`}
                >
                  {enableNewGenPlayers ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>

              <div className="bg-[#10151c] border border-[#1e2733] p-4 rounded-xl mt-4 space-y-3">
                <span className="text-[10px] uppercase font-bold text-[#e2b64a] tracking-wider block">
                  Career Blueprint Summary
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[#8b97a3]">
                  <div>
                    Manager: <strong className="text-[#e8edf2] block">{managerName}</strong>
                  </div>
                  <div>
                    Nation: <strong className="text-[#e8edf2] block">{selectedTeam.name}</strong>
                  </div>
                  <div>
                    Difficulty: <strong className="text-[#e2b64a] block">{difficulty}</strong>
                  </div>
                  <div>
                    Preferred Format:{' '}
                    <strong className="text-[#e8edf2] block">{preferredFormat}</strong>
                  </div>
                  <div>
                    Philosophy:{' '}
                    <strong className="text-[#e8edf2] block">{managementStyle}</strong>
                  </div>
                  <div>
                    Perk:{' '}
                    <strong className="text-[#e2b64a] block truncate">
                      {coachPerk.split(':')[0]}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Nav */}
        <div className="bg-[#10151c] border-t border-[#1e2733] p-4 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center space-x-1.5 text-xs text-[#c3ccd6] hover:text-[#e8edf2] px-4 py-2 rounded-lg bg-[#070a0e] hover:bg-[#18202c] border border-[#1e2733] transition cursor-pointer font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="btn-gold flex items-center space-x-1.5 text-xs px-5 py-2.5 rounded-lg cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="btn-gold flex items-center space-x-1.5 text-xs px-6 py-2.5 rounded-lg cursor-pointer"
            >
              <span>Start International Career</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
