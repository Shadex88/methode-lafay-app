import React, { useState, useEffect, useRef } from 'react';
import { SkipForward } from 'lucide-react';

const RestTimer = ({ duration, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const intervalRef = useRef(null);
  const hasVibratedRef = useRef(false);

  useEffect(() => {
    setTimeLeft(duration);
    hasVibratedRef.current = false;

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;

        if (newTime <= 0) {
          clearInterval(intervalRef.current);

          // Vibrate when complete
          if (!hasVibratedRef.current && 'vibrate' in navigator) {
            navigator.vibrate([100, 50, 100]);
            hasVibratedRef.current = true;
          }

          setTimeout(() => {
            onComplete();
          }, 500);

          return 0;
        }

        return newTime;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [duration, onComplete]);

  const progress = ((duration - timeLeft) / duration) * 100;
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSkip = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    onComplete();
  };

  return (
    <div className="flex flex-col items-center justify-center gap-8">
      {/* Circular Timer */}
      <div className="relative w-64 h-64 flex items-center justify-center">
        <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="8"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-100"
          />
        </svg>

        <div className="text-center z-10">
          <div className="text-7xl font-mono font-bold text-[var(--color-primary)]">
            {formatTime(timeLeft)}
          </div>
          <div className="text-sm text-[var(--color-text-muted)] mt-2">
            Repos
          </div>
        </div>
      </div>

      {/* Skip Button */}
      <button
        onClick={handleSkip}
        className="bg-[var(--color-secondary)] hover:opacity-90 text-white font-bold py-3 px-8 rounded-lg flex items-center gap-2 min-h-[48px] transition-all active:scale-95"
      >
        <SkipForward size={20} />
        Passer
      </button>
    </div>
  );
};

export default RestTimer;
