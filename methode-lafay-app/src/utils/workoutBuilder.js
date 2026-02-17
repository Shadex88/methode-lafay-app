/**
 * Builds today's workout based on profile, current levels, and day of week
 */
export const buildTodayWorkout = (profileData, currentLevels, dayOfWeek, allPrograms, allExercises) => {
  if (!profileData || !dayOfWeek) {
    return { isRestDay: true };
  }

  // Get the weekly schedule - profileData now comes from getAllProfiles which extracts it
  let schedule = null;

  if (profileData.weekly_schedule) {
    if (typeof profileData.weekly_schedule === 'string') {
      // It's a reference like "Meme tableau que profil 1"
      // In this case, return rest day (can't resolve)
      schedule = null;
    } else {
      schedule = profileData.weekly_schedule;
    }
  }

  if (!schedule || !schedule[dayOfWeek]) {
    return { isRestDay: true };
  }

  const dayCategories = schedule[dayOfWeek];

  // Check if it's a rest day
  if (dayCategories.includes('repos') || dayCategories.length === 0) {
    return { isRestDay: true };
  }

  // Filter to only musculation categories
  const validCategories = ['bas_du_corps', 'taille_ventre', 'poitrine', 'bras'];
  const categoryMap = {
    'ventre': 'taille_ventre'
  };

  const filteredCategories = dayCategories
    .map(cat => categoryMap[cat] || cat)
    .filter(cat => validCategories.includes(cat));

  if (filteredCategories.length === 0) {
    return { isRestDay: true };
  }

  // Build workout for each category
  const categories = [];

  for (const categoryName of filteredCategories) {
    const currentLevel = currentLevels[categoryName] || 1;

    // Get program for this category - allPrograms is the raw programs object
    const categoryProgram = allPrograms[categoryName];
    if (!categoryProgram || !categoryProgram.levels) {
      continue;
    }

    // Find the level - levels is an array
    const levelProgram = categoryProgram.levels.find(
      (lp) => lp.level === currentLevel
    );

    if (!levelProgram || !levelProgram.exercises) {
      continue;
    }

    const exercises = [];

    for (const exerciseEntry of levelProgram.exercises) {
      // Skip entries that don't have an exercise_id (these are notes)
      if (!exerciseEntry.exercise_id) {
        continue;
      }

      const exerciseId = exerciseEntry.exercise_id;

      // allExercises is organized by category, so we need to find in the category
      const categoryExercises = allExercises[categoryName];
      let exerciseDetail = null;

      if (categoryExercises && Array.isArray(categoryExercises)) {
        exerciseDetail = categoryExercises.find(e => e.id === exerciseId);
      }

      // Build exercise object from the level exercise entry
      const exercise = {
        id: exerciseId,
        name: exerciseEntry.name || exerciseDetail?.name || `Exercise ${exerciseId}`,
        description: exerciseDetail?.description || exerciseEntry.description || '',
        execution: exerciseDetail?.execution || exerciseEntry.execution || '',
        breathing: exerciseDetail?.breathing || exerciseEntry.breathing || '',
        muscles: exerciseDetail?.muscles || [],
        equipment: exerciseDetail?.equipment || [],
        sets: exerciseEntry.sets || 3,
        reps: exerciseEntry.reps || '8-12',
        rest_seconds: exerciseEntry.rest_seconds || 60,
        type: exerciseEntry.type || exerciseDetail?.type || 'strength',
        target_muscles: exerciseDetail?.target_muscles || categoryProgram.target_muscles || [],
        prescription: exerciseEntry.prescription || ''
      };

      exercises.push(exercise);
    }

    if (exercises.length > 0) {
      categories.push({
        name: categoryName,
        exercises: exercises
      });
    }
  }

  return {
    isRestDay: false,
    categories: categories
  };
};

/**
 * Get French day name from JavaScript Date object
 */
export const getDayOfWeekFR = (date = new Date()) => {
  const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  return days[date.getDay()];
};

/**
 * Format date for display
 */
export const formatDate = (date) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(date).toLocaleDateString('fr-FR', options);
};

/**
 * Get greeting based on time of day
 */
export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bonjour';
  if (hour < 18) return 'Bon après-midi';
  return 'Bonsoir';
};

/**
 * Count sessions in current week
 */
export const countSessionsThisWeek = (sessions) => {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  return sessions.filter(session => {
    const sessionDate = new Date(session.date);
    return sessionDate >= weekStart;
  }).length;
};
