import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { ChevronRight, Check } from 'lucide-react';

const OnboardingFlow = () => {
  const { completeOnboarding, getAllProfiles } = useAppContext();
  const [step, setStep] = useState(1);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [selectedLevels, setSelectedLevels] = useState({
    bas_du_corps: 1,
    taille_ventre: 1,
    poitrine: 1
  });

  const profiles = getAllProfiles();

  const handleProfileSelect = (profile) => {
    setSelectedProfile(profile);
    setStep(3);
  };

  const handleLevelChange = (category, level) => {
    setSelectedLevels(prev => ({
      ...prev,
      [category]: level
    }));
  };

  const handleComplete = () => {
    if (selectedProfile) {
      completeOnboarding(selectedProfile, selectedLevels);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col items-center justify-center p-6">
      {/* Step 1: Welcome */}
      {step === 1 && (
        <div className="text-center max-w-md w-full">
          <div className="mb-8">
            <h1 className="text-5xl font-bold text-[var(--color-primary)] mb-4">
              Lafay Training
            </h1>
            <p className="text-xl text-[var(--color-text)] mb-2">
              Méthode Lafay Féminin
            </p>
            <p className="text-[var(--color-text-muted)]">
              Votre application de musculation personnalisée
            </p>
          </div>

          <button
            onClick={() => setStep(2)}
            className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-2 min-h-[48px] transition-all active:scale-95"
          >
            Commencer
            <ChevronRight size={20} />
          </button>
        </div>
      )}

      {/* Step 2: Profile Selection */}
      {step === 2 && (
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-[var(--color-text)] mb-6 text-center">
            Choisir votre profil
          </h2>

          <div className="space-y-3">
            {profiles.map((profile) => (
              <button
                key={profile.name}
                onClick={() => handleProfileSelect(profile)}
                className="w-full bg-[var(--color-card)] hover:bg-[var(--color-card-hover)] border-2 border-[var(--color-border)] rounded-lg p-4 text-left transition-all active:scale-95 min-h-[80px]"
              >
                <h3 className="font-bold text-[var(--color-text)] mb-1">
                  {profile.name}
                </h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  {profile.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Level Selection */}
      {step === 3 && selectedProfile && (
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-[var(--color-text)] mb-2 text-center">
            Vos niveaux
          </h2>
          <p className="text-[var(--color-text-muted)] text-center mb-6 text-sm">
            Sélectionnez votre niveau pour chaque groupe musculaire
          </p>

          <div className="space-y-6">
            {Object.entries(selectedLevels).map(([category, level]) => (
              <div key={category}>
                <label className="block text-[var(--color-text)] font-semibold mb-3 capitalize">
                  {category === 'bas_du_corps' && 'Bas du corps'}
                  {category === 'taille_ventre' && 'Taille/Ventre'}
                  {category === 'poitrine' && 'Poitrine'}
                </label>
                <div className="flex gap-3">
                  {[1, 2, 3].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => handleLevelChange(category, lvl)}
                      className={`flex-1 py-3 rounded-lg font-bold text-lg transition-all min-h-[48px] ${
                        level === lvl
                          ? 'bg-[var(--color-primary)] text-white'
                          : 'bg-[var(--color-card)] text-[var(--color-text-muted)] border border-[var(--color-border)]'
                      } active:scale-95`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleComplete}
            className="w-full bg-[var(--color-success)] hover:bg-opacity-90 text-white font-bold py-4 px-6 rounded-lg mt-8 flex items-center justify-center gap-2 min-h-[48px] transition-all active:scale-95"
          >
            <Check size={20} />
            Confirmer et commencer
          </button>
        </div>
      )}
    </div>
  );
};

export default OnboardingFlow;
