import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { getSettings, saveSettings } from '../../db/database';
import { getSessions, deleteSession } from '../../db/database';
import { ChevronRight, Download, RotateCcw, Volume2, Vibrate } from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const { profile, currentLevels, updateProfile, updateLevels, getAllProfiles, resetApp } = useAppContext();

  const [restDuration, setRestDuration] = useState(60);
  const [enableSound, setEnableSound] = useState(true);
  const [enableVibration, setEnableVibration] = useState(true);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await getSettings();
      setRestDuration(settings.restDuration || 60);
      setEnableSound(settings.enableSound !== false);
      setEnableVibration(settings.enableVibration !== false);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = async (key, value) => {
    try {
      const settings = await getSettings();
      const updated = {
        ...settings,
        [key]: value
      };
      await saveSettings(updated);

      if (key === 'restDuration') setRestDuration(value);
      if (key === 'enableSound') setEnableSound(value);
      if (key === 'enableVibration') setEnableVibration(value);
    } catch (error) {
      console.error('Error saving setting:', error);
    }
  };

  const handleExportData = async () => {
    try {
      const sessions = await getSessions();
      const data = {
        export_date: new Date().toISOString(),
        profile: profile,
        levels: currentLevels,
        sessions: sessions,
        total_sessions: sessions.length
      };

      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lafay-training-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const handleResetApp = async () => {
    try {
      // Delete all sessions
      const sessions = await getSessions();
      for (const session of sessions) {
        await deleteSession(session.id);
      }

      // Reset app state
      resetApp();
      navigate('/');
    } catch (error) {
      console.error('Error resetting app:', error);
    }
  };

  const allProfiles = getAllProfiles();

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="pt-4">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">
          Paramètres
        </h1>
      </div>

      {!loading && (
        <>
          {/* Profile Section */}
          <section>
            <h2 className="text-sm font-bold text-[var(--color-accent)] uppercase mb-3">
              Profil
            </h2>

            <div className="bg-[var(--color-card)] rounded-lg p-4 border border-[var(--color-border)] mb-3">
              <p className="text-[var(--color-text-muted)] text-xs uppercase mb-1 font-semibold">
                Profil actuel
              </p>
              <p className="text-[var(--color-text)] font-bold text-lg mb-3">
                {profile?.name || 'Aucun'}
              </p>
              {profile?.description && (
                <p className="text-sm text-[var(--color-text-muted)] mb-4">
                  {profile.description}
                </p>
              )}
              <button
                onClick={() => {
                  resetApp();
                  navigate('/');
                }}
                className="w-full bg-[var(--color-secondary)] hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg text-sm min-h-[44px] transition-all active:scale-95"
              >
                Changer de profil
              </button>
            </div>

            {/* Levels */}
            <div className="space-y-3">
              {Object.entries(currentLevels).map(([category, level]) => (
                <div key={category} className="bg-[var(--color-card)] rounded-lg p-4 border border-[var(--color-border)]">
                  <p className="text-[var(--color-text-muted)] text-xs uppercase font-semibold mb-2">
                    {category === 'bas_du_corps' && 'Bas du corps'}
                    {category === 'taille_ventre' && 'Taille/Ventre'}
                    {category === 'poitrine' && 'Poitrine'}
                  </p>
                  <div className="flex gap-2">
                    {[1, 2, 3].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => {
                          const newLevels = { ...currentLevels, [category]: lvl };
                          updateLevels(newLevels);
                        }}
                        className={`flex-1 py-2 rounded font-bold transition-all ${
                          level === lvl
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'bg-[var(--color-bg)] text-[var(--color-text-muted)] border border-[var(--color-border)]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Training Section */}
          <section>
            <h2 className="text-sm font-bold text-[var(--color-accent)] uppercase mb-3">
              Entraînement
            </h2>

            <div className="bg-[var(--color-card)] rounded-lg p-4 border border-[var(--color-border)]">
              <p className="text-[var(--color-text-muted)] text-xs uppercase font-semibold mb-3">
                Durée du repos (secondes)
              </p>
              <div className="flex items-center gap-4 mb-3">
                <input
                  type="range"
                  min="30"
                  max="180"
                  value={restDuration}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setRestDuration(val);
                    handleSettingChange('restDuration', val);
                  }}
                  className="flex-1 h-2 bg-[var(--color-border)] rounded-lg appearance-none cursor-pointer accent-[var(--color-primary)]"
                />
                <span className="text-[var(--color-primary)] font-bold text-lg min-w-12 text-center">
                  {restDuration}s
                </span>
              </div>
            </div>
          </section>

          {/* Accessibility Section */}
          <section>
            <h2 className="text-sm font-bold text-[var(--color-accent)] uppercase mb-3">
              Accessibilité
            </h2>

            <div className="space-y-3">
              <div className="bg-[var(--color-card)] rounded-lg p-4 border border-[var(--color-border)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 size={20} className="text-[var(--color-primary)]" />
                  <span className="text-[var(--color-text)] font-semibold">
                    Son
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableSound}
                    onChange={(e) => handleSettingChange('enableSound', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[var(--color-border)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-primary)]" />
                </label>
              </div>

              <div className="bg-[var(--color-card)] rounded-lg p-4 border border-[var(--color-border)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Vibrate size={20} className="text-[var(--color-primary)]" />
                  <span className="text-[var(--color-text)] font-semibold">
                    Vibrations
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableVibration}
                    onChange={(e) => handleSettingChange('enableVibration', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[var(--color-border)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-primary)]" />
                </label>
              </div>
            </div>
          </section>

          {/* Data Section */}
          <section>
            <h2 className="text-sm font-bold text-[var(--color-accent)] uppercase mb-3">
              Données
            </h2>

            <button
              onClick={handleExportData}
              className="w-full bg-[var(--color-card)] hover:bg-[var(--color-card-hover)] border border-[var(--color-border)] rounded-lg p-4 flex items-center justify-between transition-all active:scale-95 min-h-[48px]"
            >
              <div className="flex items-center gap-3">
                <Download size={20} className="text-[var(--color-accent)]" />
                <span className="text-[var(--color-text)] font-semibold">
                  Exporter vos données
                </span>
              </div>
              <ChevronRight size={20} className="text-[var(--color-text-muted)]" />
            </button>
          </section>

          {/* Danger Zone */}
          <section>
            <h2 className="text-sm font-bold text-red-500 uppercase mb-3">
              Zone de risque
            </h2>

            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full bg-red-900 hover:bg-red-800 border border-red-700 rounded-lg p-4 flex items-center justify-between transition-all active:scale-95 min-h-[48px]"
              >
                <div className="flex items-center gap-3">
                  <RotateCcw size={20} className="text-white" />
                  <span className="text-white font-semibold">
                    Réinitialiser toutes les données
                  </span>
                </div>
                <ChevronRight size={20} className="text-red-200" />
              </button>
            ) : (
              <div className="bg-red-900 border border-red-700 rounded-lg p-4">
                <p className="text-white font-bold mb-3">
                  Êtes-vous sûr?
                </p>
                <p className="text-red-100 text-sm mb-4">
                  Cette action supprimera votre profil, vos niveaux, tout l'historique d'entraînement et réinitialisera l'application.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="bg-red-800 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-all min-h-[40px]"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleResetApp}
                    className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded transition-all min-h-[40px]"
                  >
                    Réinitialiser
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* App Info */}
          <section className="text-center pb-4">
            <p className="text-[var(--color-text-muted)] text-xs">
              Lafay Training v1.0.0
            </p>
            <p className="text-[var(--color-text-muted)] text-xs mt-1">
              Méthode Lafay Féminin
            </p>
          </section>
        </>
      )}
    </div>
  );
};

export default Settings;
