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

export type CountryGameStatus = 'playing' | 'won' | 'lost';

interface CountryWordleState {
  target: CountryStats;
  guesses: CountryGuessRecord[];
  status: CountryGameStatus;
  roundNumber: number;
  stats: {
    played: number;
    won: number;
    streak: number;
  };
  startNewGame: (forcedCode?: string) => Promise<void>;
  submitGuess: (code: string) => void;
  giveUp: () => void;
}

function getInitialTarget(): CountryStats {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get('target');
    if (forced) {
      const match = getCountryByCode(forced);
      if (match) return match;
    }
  }
  return ALL_COUNTRIES[Math.floor(Math.random() * ALL_COUNTRIES.length)];
}

export const useCountryWordleStore = create<CountryWordleState>((set, get) => ({
  target: getInitialTarget(),
  guesses: [],
  status: 'playing',
  roundNumber: 1,
  stats: {
    played: 0,
    won: 0,
    streak: 0,
  },

  async startNewGame(forcedCode?: string) {
    const current = get().target;
    const next = await defaultCountryTargetProvider.getNextTarget(ALL_COUNTRIES, {
      excludeCode: current?.code,
      forcedCode,
    });
    set((state) => ({
      target: next,
      guesses: [],
      status: 'playing',
      roundNumber: state.roundNumber + 1,
    }));
  },

  submitGuess(code: string) {
    const { status, guesses, target, stats } = get();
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

    set({
      guesses: nextGuesses,
      status: nextStatus,
      stats: nextStats,
    });
  },

  giveUp() {
    const { status, stats } = get();
    if (status !== 'playing') return;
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
