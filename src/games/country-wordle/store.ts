import { create } from 'zustand';
import {
  ALL_COUNTRIES,
  COUNTRY_MAX_GUESSES,
  defaultCountryTargetProvider,
  evaluateCountryGuess,
  getCountryByCode,
  type CountryGuessRecord,
  type CountryStats,
} from '../../core/countries';
import type { DailyPuzzlePayload } from '../../core/daily';
import { useGameModeStore, type GameMode } from '../../core/gameMode';

export type CountryGameStatus = 'playing' | 'won' | 'lost';

const DAILY_STORAGE_KEY = 'flagsle.daily.country';

interface PersistedDailyCountry {
  date: string;
  guessCodes: string[];
  gaveUp?: boolean;
}

function loadDailyProgress(date: string): PersistedDailyCountry | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedDailyCountry;
    if (parsed && parsed.date === date && Array.isArray(parsed.guessCodes)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveDailyProgress(data: PersistedDailyCountry) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function buildDailyState(daily: DailyPuzzlePayload): {
  target: CountryStats;
  guesses: CountryGuessRecord[];
  status: CountryGameStatus;
} {
  const target = getCountryByCode(daily.countryWordleCode) ?? ALL_COUNTRIES[0];
  const saved = loadDailyProgress(daily.date);
  if (!saved) {
    return { target, guesses: [], status: 'playing' };
  }

  const guesses: CountryGuessRecord[] = [];
  let status: CountryGameStatus = 'playing';

  for (const code of saved.guessCodes) {
    if (status !== 'playing') break;
    const country = getCountryByCode(code);
    if (!country || guesses.some((g) => g.country.code === country.code)) continue;
    const record = evaluateCountryGuess(country, target);
    guesses.push(record);
    if (record.isCorrectCountry) {
      status = 'won';
    } else if (guesses.length >= COUNTRY_MAX_GUESSES) {
      status = 'lost';
    }
  }

  if (saved.gaveUp && status === 'playing') {
    status = 'lost';
  }

  return { target, guesses, status };
}

interface CountryWordleState {
  target: CountryStats;
  guesses: CountryGuessRecord[];
  status: CountryGameStatus;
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
      const match = getCountryByCode(forced);
      if (match) {
        return {
          target: match,
          guesses: [] as CountryGuessRecord[],
          status: 'playing' as CountryGameStatus,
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
    target: ALL_COUNTRIES[Math.floor(Math.random() * ALL_COUNTRIES.length)],
    guesses: [] as CountryGuessRecord[],
    status: 'playing' as CountryGameStatus,
    activeMode: 'endless' as GameMode,
    activeDailyDate: null as string | null,
  };
}

const initial = getInitialState();

export const useCountryWordleStore = create<CountryWordleState>((set, get) => ({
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
        state.target.code === daily.countryWordleCode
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
      const next = ALL_COUNTRIES[Math.floor(Math.random() * ALL_COUNTRIES.length)];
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
    const next = await defaultCountryTargetProvider.getNextTarget(ALL_COUNTRIES, {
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
    if (guesses.some((g) => g.country.code === code)) return;

    const country = getCountryByCode(code);
    if (!country) return;

    const record = evaluateCountryGuess(country, target);
    const nextGuesses = [...guesses, record];

    let nextStatus: CountryGameStatus = 'playing';
    let nextStats = stats;

    if (record.isCorrectCountry) {
      nextStatus = 'won';
      nextStats = {
        played: stats.played + 1,
        won: stats.won + 1,
        streak: stats.streak + 1,
      };
    } else if (nextGuesses.length >= COUNTRY_MAX_GUESSES) {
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
        guessCodes: nextGuesses.map((g) => g.country.code),
      });
    }

    set({
      guesses: nextGuesses,
      status: nextStatus,
      stats: nextStats,
    });
  },

  giveUp() {
    const { status, stats, guesses, activeMode, activeDailyDate } = get();
    if (status !== 'playing') return;

    if (activeMode === 'daily' && activeDailyDate) {
      saveDailyProgress({
        date: activeDailyDate,
        guessCodes: guesses.map((g) => g.country.code),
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
