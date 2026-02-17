import React, { useState, useEffect } from 'react';
import { getSessions, deleteSession } from '../../db/database';
import { Trash2, ChevronDown } from 'lucide-react';

const TrainingLog = () => {
  const [sessions, setSessions] = useState([]);
  const [expandedSession, setExpandedSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const allSessions = await getSessions();
      setSessions(allSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette session?')) {
      try {
        await deleteSession(id);
        setSessions(sessions.filter(s => s.id !== id));
      } catch (error) {
        console.error('Error deleting session:', error);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDateDisplay = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pt-4">
        <h1 className="text-2xl font-bold text-[var(--color-text)] mb-2">
          Historique d'entraînement
        </h1>
        <p className="text-[var(--color-text-muted)] text-sm">
          {sessions.length} session{sessions.length !== 1 ? 's' : ''} enregistrée{sessions.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Sessions List */}
      {loading ? (
        <div className="bg-[var(--color-card)] rounded-lg p-8 text-center border border-[var(--color-border)]">
          <p className="text-[var(--color-text-muted)]">Chargement...</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="bg-[var(--color-card)] rounded-lg p-8 text-center border border-[var(--color-border)]">
          <p className="text-[var(--color-text-muted)] mb-2">
            Aucune session enregistrée
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            Complétez un entraînement pour commencer à tracker vos progrès
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] overflow-hidden"
            >
              {/* Session Header */}
              <button
                onClick={() => setExpandedSession(
                  expandedSession === session.id ? null : session.id
                )}
                className="w-full p-4 flex items-start justify-between hover:bg-[var(--color-card-hover)] transition-all active:scale-95"
              >
                <div className="text-left flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-[var(--color-text)]">
                      {session.profileName || 'Session'}
                    </p>
                    <span className="bg-[var(--color-primary)] text-white text-xs px-2 py-0.5 rounded">
                      {session.dayOfWeek}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {formatDate(session.date)}
                  </p>
                </div>

                <div className="text-right mr-2">
                  <p className="text-lg font-bold text-[var(--color-success)]">
                    {session.totalReps || 0}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    répétitions
                  </p>
                </div>

                <ChevronDown
                  size={20}
                  className={`text-[var(--color-primary)] transition-transform ${
                    expandedSession === session.id ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Session Details */}
              {expandedSession === session.id && (
                <div className="border-t border-[var(--color-border)] p-4 bg-[var(--color-bg)] space-y-4">
                  {session.categories && session.categories.map((category, catIdx) => (
                    <div key={catIdx} className="pb-4 border-b border-[var(--color-border)] last:border-0 last:pb-0">
                      <h3 className="font-bold text-[var(--color-accent)] text-sm uppercase mb-3">
                        {category.name === 'bas_du_corps' && 'Bas du corps'}
                        {category.name === 'taille_ventre' && 'Taille/Ventre'}
                        {category.name === 'poitrine' && 'Poitrine'}
                        {category.name === 'bras' && 'Bras'}
                      </h3>

                      {category.exercises && category.exercises.map((exercise, exIdx) => (
                        <div key={exIdx} className="mb-3 last:mb-0">
                          <p className="text-[var(--color-text)] font-semibold text-sm mb-2">
                            {exercise.name}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {exercise.sets && exercise.sets.map((set, setIdx) => (
                              <span
                                key={setIdx}
                                className="bg-[var(--color-card)] text-[var(--color-text)] text-xs px-2 py-1 rounded border border-[var(--color-border)]"
                              >
                                Série {set.setNumber}: {set.reps} rép.
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDelete(session.id)}
                    className="w-full mt-4 bg-red-900 hover:bg-red-800 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 min-h-[44px] transition-all active:scale-95"
                  >
                    <Trash2 size={18} />
                    Supprimer cette session
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TrainingLog;
