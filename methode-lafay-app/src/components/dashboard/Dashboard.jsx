import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { getSessions } from '../../db/database';
import {
  buildTodayWorkout,
  getDayOfWeekFR,
  formatDate,
  getGreeting,
  countSessionsThisWeek
} from '../../utils/workoutBuilder';
import { Flame, Calendar } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { profile, currentLevels, getAllPrograms, getAllExercises } = useAppContext();
  const [workout, setWorkout] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        // Load sessions
        const allSessions = await getSessions();
        setSessions(allSessions);

        // Build today's workout
        const dayOfWeek = getDayOfWeekFR();
        const allPrograms = getAllPrograms();
        const allExercises = getAllExercises();

        const todayWorkout = buildTodayWorkout(
          profile,
          currentLevels,
          dayOfWeek,
          allPrograms,
          allExercises
        );

        setWorkout(todayWorkout);
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [profile, currentLevels, getAllPrograms, getAllExercises]);

  const sessionsThisWeek = countSessionsThisWeek(sessions);

  const getDayName = () => {
    const days = {
      'lundi': 'Lundi',
      'mardi': 'Mardi',
      'mercredi': 'Mercredi',
      'jeudi': 'Jeudi',
      'vendredi': 'Vendredi',
      'samedi': 'Samedi',
      'dimanche': 'Dimanche'
    };
    return days[getDayOfWeekFR()] || 'Aujourd\'hui';
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="pt-2">
        <h1 className="text-3xl font-bold text-[var(--color-text)] mb-1">
          {getGreeting()}, {profile?.name || 'Athlète'}!
        </h1>
        <p className="text-[var(--color-text-muted)] flex items-center gap-2">
          <Calendar size={16} />
          {getDayName()} {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Workout Card */}
      {!loading && workout && (
        <>
          {workout.isRestDay ? (
            <div className="bg-[var(--color-card)] border-2 border-[var(--color-secondary)] rounded-lg p-6 text-center">
              <div className="text-5xl mb-4">😌</div>
              <h2 className="text-2xl font-bold text-[var(--color-text)] mb-2">
                Jour de repos
              </h2>
              <p className="text-[var(--color-text-muted)] mb-4">
                Reposez-vous et récupérez pour vos prochains entraînements
              </p>
              <button
                onClick={() => navigate('/log')}
                className="bg-[var(--color-secondary)] hover:opacity-90 text-white font-bold py-3 px-6 rounded-lg min-h-[48px] transition-all active:scale-95"
              >
                Voir l'historique
              </button>
            </div>
          ) : (
            <div className="bg-[var(--color-card)] border-2 border-[var(--color-primary)] rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <Flame size={24} className="text-[var(--color-primary)]" />
                <h2 className="text-xl font-bold text-[var(--color-text)]">
                  Entraînement du jour
                </h2>
              </div>

              {workout.categories.map((category, idx) => (
                <div key={idx} className="mb-4 pb-4 border-b border-[var(--color-border)] last:border-0 last:pb-0 last:mb-0">
                  <h3 className="font-bold text-[var(--color-accent)] text-sm uppercase mb-2">
                    {category.name === 'bas_du_corps' && 'Bas du corps'}
                    {category.name === 'taille_ventre' && 'Taille/Ventre'}
                    {category.name === 'poitrine' && 'Poitrine'}
                    {category.name === 'bras' && 'Bras'}
                  </h3>
                  <ul className="space-y-1">
                    {category.exercises.map((ex, i) => (
                      <li key={i} className="text-sm text-[var(--color-text)]">
                        • {ex.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <button
                onClick={() => navigate('/workout')}
                className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-bold py-4 px-6 rounded-lg mt-4 min-h-[48px] transition-all active:scale-95"
              >
                Commencer l'entraînement
              </button>
            </div>
          )}
        </>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[var(--color-card)] rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-[var(--color-primary)] mb-1">
            {sessionsThisWeek}
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">
            Entraînements cette semaine
          </p>
        </div>

        <div className="bg-[var(--color-card)] rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-[var(--color-secondary)] mb-1">
            {profile?.name || 'N/A'}
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">
            Profil actif
          </p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate('/exercises')}
          className="bg-[var(--color-card)] hover:bg-[var(--color-card-hover)] border border-[var(--color-border)] rounded-lg p-4 text-center transition-all active:scale-95 min-h-[48px]"
        >
          <p className="font-semibold text-[var(--color-text)]">Exercices</p>
          <p className="text-xs text-[var(--color-text-muted)]">Catalogue</p>
        </button>
        <button
          onClick={() => navigate('/log')}
          className="bg-[var(--color-card)] hover:bg-[var(--color-card-hover)] border border-[var(--color-border)] rounded-lg p-4 text-center transition-all active:scale-95 min-h-[48px]"
        >
          <p className="font-semibold text-[var(--color-text)]">Historique</p>
          <p className="text-xs text-[var(--color-text-muted)]">Vos sessions</p>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
