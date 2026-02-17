import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { saveSession, getSettings } from '../../db/database';
import {
  buildTodayWorkout,
  getDayOfWeekFR
} from '../../utils/workoutBuilder';
import RestTimer from './RestTimer';
import { ChevronUp, ChevronDown, Check, ArrowLeft } from 'lucide-react';

const WorkoutSession = () => {
  const navigate = useNavigate();
  const { profile, currentLevels, getAllPrograms, getAllExercises } = useAppContext();

  const [phase, setPhase] = useState('exercise'); // 'exercise' | 'rest' | 'complete'
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [workout, setWorkout] = useState(null);
  const [repsLogged, setRepsLogged] = useState({});
  const [loading, setLoading] = useState(true);
  const [restDuration, setRestDuration] = useState(60);
  const [repInput, setRepInput] = useState('');

  // Load workout and rest duration on mount
  useEffect(() => {
    const loadWorkout = async () => {
      try {
        const allPrograms = getAllPrograms();
        const allExercises = getAllExercises();
        const dayOfWeek = getDayOfWeekFR();

        const todayWorkout = buildTodayWorkout(
          profile,
          currentLevels,
          dayOfWeek,
          allPrograms,
          allExercises
        );

        if (todayWorkout.isRestDay) {
          navigate('/');
          return;
        }

        setWorkout(todayWorkout);

        // Load rest duration setting
        const settings = await getSettings();
        setRestDuration(settings.restDuration || 60);
      } catch (error) {
        console.error('Error loading workout:', error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadWorkout();
  }, [profile, currentLevels, getAllPrograms, getAllExercises, navigate]);

  const currentCategory = workout?.categories[currentCategoryIndex];
  const currentExercise = currentCategory?.exercises[currentExerciseIndex];

  const getSessionKey = useCallback((catIdx, exIdx, setNum) => {
    return `${catIdx}-${exIdx}-${setNum}`;
  }, []);

  const handleRepsSubmit = useCallback(() => {
    if (!currentExercise || !repInput.trim()) return;

    const key = getSessionKey(currentCategoryIndex, currentExerciseIndex, currentSet);
    const reps = parseInt(repInput);

    setRepsLogged(prev => ({
      ...prev,
      [key]: reps
    }));

    const totalSets = currentExercise.sets;

    if (currentSet < totalSets) {
      // Start rest timer
      setPhase('rest');
      setRepInput('');
    } else {
      // Move to next exercise
      if (currentExerciseIndex < currentCategory.exercises.length - 1) {
        setCurrentExerciseIndex(prev => prev + 1);
        setCurrentSet(1);
        setPhase('exercise');
        setRepInput('');
      } else if (currentCategoryIndex < workout.categories.length - 1) {
        // Move to next category
        setCurrentCategoryIndex(prev => prev + 1);
        setCurrentExerciseIndex(0);
        setCurrentSet(1);
        setPhase('exercise');
        setRepInput('');
      } else {
        // Workout complete
        setPhase('complete');
      }
    }
  }, [currentExercise, repInput, currentCategoryIndex, currentExerciseIndex, currentSet, currentCategory, workout, getSessionKey]);

  const handleRestComplete = useCallback(() => {
    setCurrentSet(prev => prev + 1);
    setPhase('exercise');
  }, []);

  const handleCompleteWorkout = async () => {
    try {
      // Build session data
      const sessionData = {
        profileId: profile.id,
        profileName: profile.name,
        date: new Date().toISOString(),
        dayOfWeek: getDayOfWeekFR(),
        categories: workout.categories.map((cat, catIdx) => ({
          name: cat.name,
          exercises: cat.exercises.map((ex, exIdx) => ({
            id: ex.id,
            name: ex.name,
            sets: []
          }))
        })),
        totalReps: Object.values(repsLogged).reduce((a, b) => a + b, 0)
      };

      // Add reps data to session
      Object.entries(repsLogged).forEach(([key, reps]) => {
        const [catIdx, exIdx, setNum] = key.split('-').map(Number);
        if (sessionData.categories[catIdx]?.exercises[exIdx]) {
          sessionData.categories[catIdx].exercises[exIdx].sets.push({
            setNumber: setNum,
            reps: reps
          });
        }
      });

      await saveSession(sessionData);
      navigate('/');
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  const handleIncrement = () => {
    setRepInput(String(parseInt(repInput || '0') + 1));
  };

  const handleDecrement = () => {
    const current = parseInt(repInput || '0');
    if (current > 0) {
      setRepInput(String(current - 1));
    }
  };

  if (loading || !workout || !currentExercise) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-[var(--color-primary)] text-4xl mb-2">
            Chargement...
          </div>
        </div>
      </div>
    );
  }

  // Rest Timer Phase
  if (phase === 'rest') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-8 pt-8">
        <div className="text-center mb-4">
          <p className="text-[var(--color-text-muted)] text-sm uppercase mb-2">
            Série {currentSet} de {currentExercise.sets} complétée
          </p>
          <h2 className="text-2xl font-bold text-[var(--color-text)]">
            Temps de repos
          </h2>
        </div>

        <RestTimer duration={restDuration} onComplete={handleRestComplete} />
      </div>
    );
  }

  // Workout Complete Phase
  if (phase === 'complete') {
    const totalExercises = workout.categories.reduce((sum, cat) => sum + cat.exercises.length, 0);
    const totalReps = Object.values(repsLogged).reduce((a, b) => a + b, 0);

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <div className="text-center max-w-md w-full">
          <div className="text-6xl mb-6">✨</div>

          <h1 className="text-4xl font-bold text-[var(--color-success)] mb-4">
            Entraînement terminé!
          </h1>

          <div className="bg-[var(--color-card)] rounded-lg p-6 mb-6 space-y-4">
            <div>
              <p className="text-[var(--color-text-muted)] text-sm">Exercices</p>
              <p className="text-3xl font-bold text-[var(--color-primary)]">
                {totalExercises}
              </p>
            </div>
            <div className="border-t border-[var(--color-border)] pt-4">
              <p className="text-[var(--color-text-muted)] text-sm">Total répétitions</p>
              <p className="text-3xl font-bold text-[var(--color-accent)]">
                {totalReps}
              </p>
            </div>
          </div>

          <button
            onClick={handleCompleteWorkout}
            className="w-full bg-[var(--color-success)] hover:opacity-90 text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-2 min-h-[48px] transition-all active:scale-95 mb-3"
          >
            <Check size={20} />
            Enregistrer et retour
          </button>

          <button
            onClick={() => navigate('/')}
            className="w-full bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-text)] font-bold py-4 px-6 rounded-lg min-h-[48px] transition-all active:scale-95"
          >
            Retour au tableau de bord
          </button>
        </div>
      </div>
    );
  }

  // Exercise Phase
  const exerciseKey = getSessionKey(currentCategoryIndex, currentExerciseIndex, currentSet);
  const loggedReps = repsLogged[exerciseKey] || '';

  return (
    <div className="space-y-6 pb-8">
      {/* Progress */}
      <div className="pt-4">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-xl font-bold text-[var(--color-text)]">
            {currentCategory.name === 'bas_du_corps' && 'Bas du corps'}
            {currentCategory.name === 'taille_ventre' && 'Taille/Ventre'}
            {currentCategory.name === 'poitrine' && 'Poitrine'}
            {currentCategory.name === 'bras' && 'Bras'}
          </h1>
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-[var(--color-card)] rounded-lg transition-all"
          >
            <ArrowLeft size={24} className="text-[var(--color-text)]" />
          </button>
        </div>

        <div className="text-sm text-[var(--color-text-muted)] mb-3">
          Exercice {currentExerciseIndex + 1} de {currentCategory.exercises.length} (Catégorie {currentCategoryIndex + 1} de {workout.categories.length})
        </div>

        <div className="w-full bg-[var(--color-card)] rounded-full h-2">
          <div
            className="bg-[var(--color-primary)] h-2 rounded-full transition-all"
            style={{
              width: `${((currentCategoryIndex + (currentExerciseIndex + 1) / currentCategory.exercises.length) / workout.categories.length) * 100}%`
            }}
          />
        </div>
      </div>

      {/* Exercise Card */}
      <div className="bg-[var(--color-card)] border-2 border-[var(--color-primary)] rounded-lg p-6">
        <h2 className="text-2xl font-bold text-[var(--color-text)] mb-1">
          {currentExercise.name}
        </h2>

        <p className="text-[var(--color-accent)] font-semibold text-sm mb-4">
          Série {currentSet} de {currentExercise.sets}
        </p>

        {currentExercise.target_muscles && currentExercise.target_muscles.length > 0 && (
          <div className="mb-4 pb-4 border-b border-[var(--color-border)]">
            <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
              Muscles ciblés
            </p>
            <div className="flex flex-wrap gap-2">
              {currentExercise.target_muscles.map((muscle, i) => (
                <span
                  key={i}
                  className="bg-[var(--color-primary)] text-white text-xs px-3 py-1 rounded-full"
                >
                  {muscle}
                </span>
              ))}
            </div>
          </div>
        )}

        {currentExercise.description && (
          <div className="mb-4 pb-4 border-b border-[var(--color-border)]">
            <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
              Description
            </p>
            <p className="text-[var(--color-text)] text-sm">
              {currentExercise.description}
            </p>
          </div>
        )}

        {currentExercise.execution && (
          <div className="mb-4 pb-4 border-b border-[var(--color-border)]">
            <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
              Exécution
            </p>
            <p className="text-[var(--color-text)] text-sm">
              {currentExercise.execution}
            </p>
          </div>
        )}

        <div className="bg-[var(--color-bg)] rounded p-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Répétitions</p>
              <p className="text-lg font-bold text-[var(--color-primary)]">
                {currentExercise.reps}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Repos après série</p>
              <p className="text-lg font-bold text-[var(--color-secondary)]">
                {currentExercise.rest_seconds}s
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Rep Input */}
      <div className="bg-[var(--color-card)] rounded-lg p-6 border border-[var(--color-border)]">
        <label className="block text-[var(--color-text-muted)] text-xs uppercase font-semibold mb-3">
          Répétitions effectuées
        </label>

        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={handleDecrement}
            className="bg-[var(--color-bg)] hover:bg-[var(--color-card-hover)] text-[var(--color-text)] font-bold py-3 px-4 rounded-lg min-h-[48px] flex items-center justify-center transition-all active:scale-95"
          >
            <ChevronDown size={24} />
          </button>

          <input
            type="number"
            value={repInput}
            onChange={(e) => setRepInput(e.target.value)}
            placeholder="0"
            className="flex-1 text-center text-4xl font-bold bg-[var(--color-bg)] text-[var(--color-primary)] border-2 border-[var(--color-primary)] rounded-lg py-4 px-6 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-2 focus:ring-offset-[var(--color-card)]"
            min="0"
          />

          <button
            onClick={handleIncrement}
            className="bg-[var(--color-bg)] hover:bg-[var(--color-card-hover)] text-[var(--color-text)] font-bold py-3 px-4 rounded-lg min-h-[48px] flex items-center justify-center transition-all active:scale-95"
          >
            <ChevronUp size={24} />
          </button>
        </div>

        <button
          onClick={handleRepsSubmit}
          disabled={!repInput.trim()}
          className="w-full bg-[var(--color-success)] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-2 min-h-[48px] transition-all active:scale-95"
        >
          <Check size={20} />
          Valider
        </button>
      </div>
    </div>
  );
};

export default WorkoutSession;
