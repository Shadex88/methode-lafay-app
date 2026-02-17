import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import Layout from './components/layout/Layout';
import Dashboard from './components/dashboard/Dashboard';
import WorkoutSession from './components/workout/WorkoutSession';
import ExerciseLibrary from './components/exercises/ExerciseLibrary';
import TrainingLog from './components/log/TrainingLog';
import Settings from './components/settings/Settings';
import OnboardingFlow from './components/onboarding/OnboardingFlow';

const AppContent = () => {
  const { isOnboarded, isLoading } = useAppContext();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[var(--color-bg)]">
        <div className="text-center">
          <div className="text-4xl font-bold text-[var(--color-primary)] mb-4">
            Lafay Training
          </div>
          <div className="text-[var(--color-text-muted)]">Chargement...</div>
        </div>
      </div>
    );
  }

  if (!isOnboarded) {
    return <OnboardingFlow />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/workout" element={<WorkoutSession />} />
        <Route path="/exercises" element={<ExerciseLibrary />} />
        <Route path="/log" element={<TrainingLog />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
