import { create } from 'zustand';
import { evaluateGuess } from '../../core/compare';
import { MAX_GUESSES } from '../../core/config';
import { ALL_FLAGS, getFlagByCode } from '../../core/flags';
import { defaultTargetProvider } from '../../core/targetProvider';
import type { Flag, GuessRecord } from '../../core/types';

export type GameStatus = 'playing' | 'won' | 'lost';

interface WordleState {
  target: Flag;
  guesses: GuessRecord[];
  status: GameStatus;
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

function getInitialTarget(): Flag {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get('target');
    if (forced) {
      const match = getFlagByCode(forced);
      if (match) return match;
    }
  }
  return ALL_FLAGS[Math.floor(Math.random() * ALL_FLAGS.length)];
}

export const useWordleStore = create<WordleState>((set, get) => ({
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
    const next = await defaultTargetProvider.getNextTarget(ALL_FLAGS, {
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
