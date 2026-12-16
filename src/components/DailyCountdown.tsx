import { Clock, Infinity as InfinityIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getLocalDateKey, getNextLocalMidnightIso } from '../core/daily';
import { useGameModeStore } from '../core/gameMode';
import { useI18n } from '../i18n';

function formatRemaining(targetIso: string): string {
  const diffMs = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export function DailyCountdown() {
  const { t } = useI18n();
  const { daily, endlessUnlocked, setMode, fetchDailyFromApi } = useGameModeStore();
  const [nextMidnightIso, setNextMidnightIso] = useState(() => getNextLocalMidnightIso());
  const [remaining, setRemaining] = useState(() => formatRemaining(nextMidnightIso));

  useEffect(() => {
    const refresh = () => {
      const currentLocalDate = getLocalDateKey();
      if (currentLocalDate > daily.date) {
        setNextMidnightIso(getNextLocalMidnightIso());
        void fetchDailyFromApi();
      }
      setRemaining(formatRemaining(getNextLocalMidnightIso()));
    };

    refresh();
    const timer = window.setInterval(refresh, 1000);
    return () => window.clearInterval(timer);
  }, [daily.date, fetchDailyFromApi]);

  return (
    <div className="flex flex-wrap items-center gap-2 shrink-0">
      <div className="px-3.5 py-2 rounded-xl bg-[#fffdf9] border border-[#cfc3ac] text-xs sm:text-sm font-semibold text-[#4f4940] flex items-center gap-2">
        <Clock className="w-4 h-4 text-[#6b6359] shrink-0" />
        <span>{t('mode.nextDailyIn')}</span>
        <span className="font-mono font-bold text-[#22201d] tabular-nums">{remaining}</span>
      </div>

      {endlessUnlocked && (
        <button
          type="button"
          onClick={() => setMode('endless')}
          className="px-3.5 py-2 rounded-xl bg-[#22201d] hover:bg-[#383530] text-[#fffdf9] text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <InfinityIcon className="w-4 h-4" />
          {t('mode.playEndless')}
        </button>
      )}
    </div>
  );
}
