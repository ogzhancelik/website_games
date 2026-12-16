import { create } from 'zustand';
import { evaluateGuess } from '../../core/compare';
import { MAX_GUESSES } from '../../core/config';
import type { DailyPuzzlePayload } from '../../core/daily';
import { ALL_FLAGS, getFlagByCode } from '../../core/flags';
import { useGameModeStore, type GameMode } from '../../core/gameMode';
import { defaultTargetProvider } from '../../core/targetProvider';
import type { Flag, GuessRecord } from '../../core/types';

export type GameStatus = 'playing' | 'won' | 'lost';

const DAILY_STORAGE_KEY = 'flagsle.daily.wordle';

interface PersistedDailyWordle {
  date: string;
  targetCode?: string;
  guessCodes: string[];
  gaveUp?: boolean;
}

function loadDailyProgress(date: string, targetCode: string): PersistedDailyWordle | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedDailyWordle;
    if (
      parsed &&
      parsed.date === date &&
      parsed.targetCode === targetCode &&
      Array.isArray(parsed.guessCodes)
    ) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveDailyProgress(data: PersistedDailyWordle) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function buildDailyState(daily: DailyPuzzlePayload): {
  target: Flag;
  guesses: GuessRecord[];
  status: GameStatus;
} {
  const target = getFlagByCode(daily.wordleCode) ?? ALL_FLAGS[0];
  const saved = loadDailyProgress(daily.date, target.code);
  if (!saved) {
    return { target, guesses: [], status: 'playing' };
  }

  const guesses: GuessRecord[] = [];
  let status: GameStatus = 'playing';

  for (const code of saved.guessCodes) {
    if (status !== 'playing') break;
    const flag = getFlagByCode(code);
    if (!flag || guesses.some((g) => g.flag.code === flag.code)) continue;
    const record = evaluateGuess(flag, target);
    guesses.push(record);
    if (record.isCorrectCountry) {
      status = 'won';
    } else if (guesses.length >= MAX_GUESSES) {
      status = 'lost';
    }
  }

  if (saved.gaveUp && status === 'playing') {
    status = 'lost';
  }

  return { target, guesses, status };
}

interface WordleState {
  target: Flag;
  guesses: GuessRecord[];
  status: GameStatus;
  roundNumber: number;
  activeMode: GameMode;
  activeDailyDate: string | null;
  stats: {
    played: number;
    won: number;
    streak: number;
  };
  syncMode: (mode: GameMode, daily: DailyPuzzlePayload) => void;
  startNewGame: (forcedCode?: string) => Promise<void>;
  submitGuess: (code: string) => void;
  giveUp: () => void;
}

function getInitialState() {
  const { mode, daily } = useGameModeStore.getState();
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get('target');
    if (forced) {
      const match = getFlagByCode(forced);
      if (match) {
        return {
          target: match,
          guesses: [] as GuessRecord[],
          status: 'playing' as GameStatus,
          activeMode: 'endless' as GameMode,
          activeDailyDate: null as string | null,
        };
      }
    }
  }

  if (mode === 'daily') {
    const restored = buildDailyState(daily);
    return {
      ...restored,
      activeMode: 'daily' as GameMode,
      activeDailyDate: daily.date,
    };
  }

  return {
    target: ALL_FLAGS[Math.floor(Math.random() * ALL_FLAGS.length)],
    guesses: [] as GuessRecord[],
    status: 'playing' as GameStatus,
    activeMode: 'endless' as GameMode,
    activeDailyDate: null as string | null,
  };
}

const initial = getInitialState();

export const useWordleStore = create<WordleState>((set, get) => ({
  target: initial.target,
  guesses: initial.guesses,
  status: initial.status,
  roundNumber: 1,
  activeMode: initial.activeMode,
  activeDailyDate: initial.activeDailyDate,
  stats: {
    played: 0,
    won: 0,
    streak: 0,
  },

  syncMode(mode: GameMode, daily: DailyPuzzlePayload) {
    const state = get();
    if (mode === 'daily') {
      if (
        state.activeMode === 'daily' &&
        state.activeDailyDate === daily.date &&
        state.target.code === daily.wordleCode
      ) {
        return;
      }
      const restored = buildDailyState(daily);
      set({
        ...restored,
        activeMode: 'daily',
        activeDailyDate: daily.date,
      });
      return;
    }

    if (state.activeMode !== 'endless') {
      const next = ALL_FLAGS[Math.floor(Math.random() * ALL_FLAGS.length)];
      set((s) => ({
        target: next,
        guesses: [],
        status: 'playing',
        activeMode: 'endless',
        activeDailyDate: null,
        roundNumber: s.roundNumber + 1,
      }));
    }
  },

  async startNewGame(forcedCode?: string) {
    const { mode } = useGameModeStore.getState();
    if (mode === 'daily' && !forcedCode) return;

    const current = get().target;
    const next = await defaultTargetProvider.getNextTarget(ALL_FLAGS, {
      excludeCode: current?.code,
      forcedCode,
    });
    set((state) => ({
      target: next,
      guesses: [],
      status: 'playing',
      activeMode: forcedCode ? 'endless' : state.activeMode,
      roundNumber: state.roundNumber + 1,
    }));
  },

  submitGuess(code: string) {
    const { status, guesses, target, stats, activeMode, activeDailyDate } = get();
    if (status !== 'playing') return;
    if (guesses.some((g) => g.flag.code === code)) return;

    const flag = getFlagByCode(code);
    if (!flag) return;

    const record = evaluateGuess(flag, target);
    const nextGuesses = [...guesses, record];

    let nextStatus: GameStatus = 'playing';
    let nextStats = stats;

    if (record.isCorrectCountry) {
      nextStatus = 'won';
      nextStats = {
        played: stats.played + 1,
        won: stats.won + 1,
        streak: stats.streak + 1,
      };
    } else if (nextGuesses.length >= MAX_GUESSES) {
      nextStatus = 'lost';
      nextStats = {
        played: stats.played + 1,
        won: stats.won,
        streak: 0,
      };
    }

    if (activeMode === 'daily' && activeDailyDate) {
      saveDailyProgress({
        date: activeDailyDate,
        targetCode: target.code,
        guessCodes: nextGuesses.map((g) => g.flag.code),
      });
    }

    set({
      guesses: nextGuesses,
      status: nextStatus,
      stats: nextStats,
    });
  },

  giveUp() {
    const { status, stats, guesses, target, activeMode, activeDailyDate } = get();
    if (status !== 'playing') return;

    if (activeMode === 'daily' && activeDailyDate) {
      saveDailyProgress({
        date: activeDailyDate,
        targetCode: target.code,
        guessCodes: guesses.map((g) => g.flag.code),
        gaveUp: true,
      });
    }

    set({
      status: 'lost',
      stats: {
        played: stats.played + 1,
        won: stats.won,
        streak: 0,
      },
    });
  },
}));
