import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Dumbbell,
  BookOpen,
  Clock,
  Settings
} from 'lucide-react';

const BottomNav = () => {
  const location = useLocation();

  const tabs = [
    { path: '/', label: 'Accueil', icon: LayoutDashboard },
    { path: '/workout', label: 'Entraîner', icon: Dumbbell },
    { path: '/exercises', label: 'Exercices', icon: BookOpen },
    { path: '/log', label: 'Historique', icon: Clock },
    { path: '/settings', label: 'Paramètres', icon: Settings }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[var(--color-card)] border-t border-[var(--color-border)] safe-area-inset-bottom">
      <div className="flex justify-around items-center h-20 max-w-2xl mx-auto">
        {tabs.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex flex-col items-center justify-center w-full h-full transition-all ${
              isActive(path)
                ? 'text-[var(--color-primary)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
            }`}
          >
            <Icon size={28} strokeWidth={2} />
            <span className="text-xs mt-1 font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
