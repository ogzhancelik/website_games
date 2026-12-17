import { create } from 'zustand';
import {
  computeDailyPuzzles,
  getLocalDateKey,
  getNextLocalMidnightIso,
  type DailyPuzzlePayload,
} from './daily';

export type GameMode = 'daily' | 'endless';

const ENDLESS_UNLOCKED_KEY = 'flagsle.endlessUnlocked';
export const SECRET_UNLOCK_CODE = 'sonsuz';

/**
 * Geçici olarak sonsuz modu varsayılan erişilebilir yapar (test için).
 * Tekrar sadece "sonsuz" yazarak açılması için `false` yapın.
 */
export const ENDLESS_UNLOCKED_BY_DEFAULT = true;

export function isSecretUnlockQuery(raw: string): boolean {
  return raw.trim().toLowerCase() === SECRET_UNLOCK_CODE;
}

function readEndlessUnlocked(): boolean {
  if (ENDLESS_UNLOCKED_BY_DEFAULT) return true;
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(ENDLESS_UNLOCKED_KEY) === '1';
  } catch {
    return false;
  }
}

interface GameModeState {
  mode: GameMode;
  endlessUnlocked: boolean;
  justUnlockedNotice: boolean;
  daily: DailyPuzzlePayload;
  dailyLoadedFromServer: boolean;
  setMode: (mode: GameMode) => void;
  unlockEndless: () => void;
  dismissUnlockNotice: () => void;
  fetchDailyFromApi: () => Promise<void>;
}

export const useGameModeStore = create<GameModeState>((set, get) => ({
  mode: 'daily',
  endlessUnlocked: readEndlessUnlocked(),
  justUnlockedNotice: false,
  daily: computeDailyPuzzles(),
  dailyLoadedFromServer: false,

  setMode(mode: GameMode) {
    if (mode === 'endless' && !get().endlessUnlocked) return;
    set({ mode });
  },

  unlockEndless() {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ENDLESS_UNLOCKED_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }
    set({
      endlessUnlocked: true,
      mode: 'endless',
      justUnlockedNotice: true,
    });
  },

  dismissUnlockNotice() {
    set({ justUnlockedNotice: false });
  },

  async fetchDailyFromApi() {
    if (typeof window === 'undefined') return;
    const localDate = getLocalDateKey();
    const localNextResetAt = getNextLocalMidnightIso();
    try {
      const res = await fetch(`/api/daily?date=${encodeURIComponent(localDate)}`, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<DailyPuzzlePayload>;
      if (
        typeof data.date === 'string' &&
        typeof data.wordleCode === 'string' &&
        typeof data.chainStartCode === 'string' &&
        typeof data.chainTargetCode === 'string' &&
        typeof data.countryWordleCode === 'string'
      ) {
        set({
          daily: {
            date: data.date,
            nextResetAt: localNextResetAt,
            wordleCode: data.wordleCode,
            chainStartCode: data.chainStartCode,
            chainTargetCode: data.chainTargetCode,
            countryWordleCode: data.countryWordleCode,
          },
          dailyLoadedFromServer: true,
        });
      }
    } catch {
      // Offline / local Vite dev fallback already populated via computeDailyPuzzles()
      set({
        daily: computeDailyPuzzles(localDate),
      });
    }
  },
}));
