import React, { createContext, useContext, useState, useEffect } from 'react';
import data from '../data/methodeLafay.json';

const AppContext = createContext();

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [profile, setProfile] = useState(null);
  const [currentLevels, setCurrentLevels] = useState({
    bas_du_corps: 1,
    taille_ventre: 1,
    poitrine: 1
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedOnboarded = localStorage.getItem('isOnboarded');
      const savedProfile = localStorage.getItem('userProfile');
      const savedLevels = localStorage.getItem('currentLevels');

      if (savedOnboarded === 'true' && savedProfile) {
        setIsOnboarded(true);
        const profileData = JSON.parse(savedProfile);
        setProfile(profileData);

        if (savedLevels) {
          setCurrentLevels(JSON.parse(savedLevels));
        }
      }
    } catch (error) {
      console.error('Error loading app state:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const completeOnboarding = (selectedProfile, levels) => {
    try {
      setProfile(selectedProfile);
      setCurrentLevels(levels);
      localStorage.setItem('isOnboarded', 'true');
      localStorage.setItem('userProfile', JSON.stringify(selectedProfile));
      localStorage.setItem('currentLevels', JSON.stringify(levels));
      setIsOnboarded(true);
    } catch (error) {
      console.error('Error saving onboarding data:', error);
    }
  };

  const updateProfile = (newProfile) => {
    try {
      setProfile(newProfile);
      localStorage.setItem('userProfile', JSON.stringify(newProfile));
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const updateLevels = (newLevels) => {
    try {
      setCurrentLevels(newLevels);
      localStorage.setItem('currentLevels', JSON.stringify(newLevels));
    } catch (error) {
      console.error('Error updating levels:', error);
    }
  };

  const resetApp = () => {
    try {
      localStorage.removeItem('isOnboarded');
      localStorage.removeItem('userProfile');
      localStorage.removeItem('currentLevels');
      setIsOnboarded(false);
      setProfile(null);
      setCurrentLevels({
        bas_du_corps: 1,
        taille_ventre: 1,
        poitrine: 1
      });
    } catch (error) {
      console.error('Error resetting app:', error);
    }
  };

  const getAllProfiles = () => {
    // Convert frequent_training list to profile format
    if (data.profiles?.frequent_training && Array.isArray(data.profiles.frequent_training)) {
      return data.profiles.frequent_training.map((profile) => ({
        id: profile.id,
        name: profile.name,
        description: profile.description,
        weekly_schedule: profile.weekly_schedule,
        notes: profile.notes || ''
      }));
    }
    return [];
  };

  const getAllPrograms = () => {
    // Return the raw programs object
    return data.programs || {};
  };

  const getAllExercises = () => {
    // Return the raw exercises object (organized by category)
    return data.exercises || {};
  };

  const value = {
    isOnboarded,
    profile,
    currentLevels,
    isLoading,
    completeOnboarding,
    updateProfile,
    updateLevels,
    resetApp,
    getAllProfiles,
    getAllPrograms,
    getAllExercises
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
