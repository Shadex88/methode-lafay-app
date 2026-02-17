import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { ChevronDown } from 'lucide-react';

const ExerciseLibrary = () => {
  const { getAllExercises } = useAppContext();
  const [selectedCategory, setSelectedCategory] = useState('bas_du_corps');
  const [expandedExercise, setExpandedExercise] = useState(null);

  const allExercisesObj = getAllExercises();

  const categoryMap = {
    bas_du_corps: { name: 'Bas du corps', key: 'bas_du_corps' },
    taille_ventre: { name: 'Taille/Ventre', key: 'taille_ventre' },
    poitrine: { name: 'Poitrine', key: 'poitrine' },
    bras: { name: 'Bras', key: 'bras' },
    souplesse: { name: 'Souplesse', key: 'souplesse' }
  };

  const filteredExercises = useMemo(() => {
    const categoryExercises = allExercisesObj[selectedCategory] || [];
    return Array.isArray(categoryExercises) ? categoryExercises : [];
  }, [allExercisesObj, selectedCategory]);

  const uniqueCategories = Object.values(categoryMap).map(c => c.key);

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="pt-4">
        <h1 className="text-2xl font-bold text-[var(--color-text)] mb-4">
          Catalogue d'exercices
        </h1>

        <div className="flex flex-wrap gap-2">
          {uniqueCategories.map((cat) => {
            const displayName = Object.values(categoryMap).find(c => c.key === cat)?.name;
            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setExpandedExercise(null);
                }}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all active:scale-95 min-h-[40px] ${
                  selectedCategory === cat
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-card)] text-[var(--color-text)] border border-[var(--color-border)]'
                }`}
              >
                {displayName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Exercises List */}
      <div className="space-y-3">
        {filteredExercises.length === 0 ? (
          <div className="bg-[var(--color-card)] rounded-lg p-8 text-center border border-[var(--color-border)]">
            <p className="text-[var(--color-text-muted)]">
              Aucun exercice dans cette catégorie
            </p>
          </div>
        ) : (
          filteredExercises.map((exercise) => (
            <div
              key={exercise.id}
              className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] overflow-hidden"
            >
              {/* Exercise Header */}
              <button
                onClick={() => setExpandedExercise(
                  expandedExercise === exercise.id ? null : exercise.id
                )}
                className="w-full p-4 flex items-start justify-between hover:bg-[var(--color-card-hover)] transition-all active:scale-95"
              >
                <div className="text-left flex-1">
                  <h3 className="font-bold text-[var(--color-text)] mb-1">
                    {exercise.name}
                  </h3>
                  {exercise.description && (
                    <p className="text-sm text-[var(--color-text-muted)] line-clamp-1">
                      {exercise.description}
                    </p>
                  )}
                </div>
                <ChevronDown
                  size={20}
                  className={`text-[var(--color-primary)] ml-2 transition-transform flex-shrink-0 ${
                    expandedExercise === exercise.id ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Exercise Details */}
              {expandedExercise === exercise.id && (
                <div className="border-t border-[var(--color-border)] p-4 bg-[var(--color-bg)] space-y-4">
                  {exercise.target_muscles && exercise.target_muscles.length > 0 && (
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
                        Muscles ciblés
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {exercise.target_muscles.map((muscle, i) => (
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

                  {exercise.description && (
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
                        Description
                      </p>
                      <p className="text-sm text-[var(--color-text)]">
                        {exercise.description}
                      </p>
                    </div>
                  )}

                  {exercise.execution && (
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
                        Exécution
                      </p>
                      <p className="text-sm text-[var(--color-text)]">
                        {exercise.execution}
                      </p>
                    </div>
                  )}

                  {exercise.breathing && (
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
                        Respiration
                      </p>
                      <p className="text-sm text-[var(--color-text)]">
                        {exercise.breathing}
                      </p>
                    </div>
                  )}

                  {exercise.equipment && exercise.equipment.length > 0 && (
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
                        Équipement
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {exercise.equipment.map((eq, i) => (
                          <span
                            key={i}
                            className="bg-[var(--color-card)] text-[var(--color-text)] text-xs px-3 py-1 rounded border border-[var(--color-border)]"
                          >
                            {eq}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {exercise.type && (
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] uppercase font-semibold mb-2">
                        Type
                      </p>
                      <p className="text-sm text-[var(--color-text)] capitalize">
                        {exercise.type}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ExerciseLibrary;
