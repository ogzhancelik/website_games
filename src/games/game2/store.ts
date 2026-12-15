import { create } from 'zustand';
import {
  canLinkFlags,
  getSharedFeatures,
  pairKey,
  pickStartAndTarget,
  type SharedFeatures,
} from '../../core/flagChain';
import { ALL_FLAGS, getFlagByCode } from '../../core/flags';
import type { Flag } from '../../core/types';

export type ChainStatus = 'playing' | 'won' | 'gave_up';

export interface ChainStep {
  flag: Flag;
  sharedWithPrevious: SharedFeatures;
  autoCompleted?: boolean;
}

interface ChainState {
  start: Flag;
  target: Flag;
  steps: ChainStep[];
  optimalPath: Flag[];
  status: ChainStatus;
  errorMessage: string | null;
  roundNumber: number;
  stats: {
    played: number;
    won: number;
    streak: number;
  };
  startNewGame: (forcedStart?: string, forcedTarget?: string) => void;
  submitStep: (code: string) => boolean;
  undoLastStep: () => void;
  giveUp: () => void;
  clearError: () => void;
}

function getInitialPair() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const forcedStart = params.get('start') ?? undefined;
    const forcedTarget = params.get('target') ?? undefined;
    if (forcedStart && forcedTarget) {
      return pickStartAndTarget(ALL_FLAGS, { forcedStart, forcedTarget });
    }
  }
  return pickStartAndTarget(ALL_FLAGS);
}

const initialPair = getInitialPair();

export const useChainStore = create<ChainState>((set, get) => ({
  start: initialPair.start,
  target: initialPair.target,
  steps: [],
  optimalPath: initialPair.optimalPath,
  status: 'playing',
  errorMessage: null,
  roundNumber: 1,
  stats: {
    played: 0,
    won: 0,
    streak: 0,
  },

  startNewGame(forcedStart?: string, forcedTarget?: string) {
    const { start, target } = get();
    const next = pickStartAndTarget(ALL_FLAGS, {
      excludePairKey: pairKey(start.code, target.code),
      forcedStart,
      forcedTarget,
    });
    set((state) => ({
      start: next.start,
      target: next.target,
      steps: [],
      optimalPath: next.optimalPath,
      status: 'playing',
      errorMessage: null,
      roundNumber: state.roundNumber + 1,
    }));
  },

  submitStep(code: string) {
    const { status, start, target, steps, stats } = get();
    if (status !== 'playing') return false;

    const flag = getFlagByCode(code);
    if (!flag) return false;

    if (flag.code === start.code || steps.some((s) => s.flag.code === flag.code)) {
      set({ errorMessage: `${flag.names.tr} zaten zincirde kullanıldı.` });
      return false;
    }

    const currentFlag = steps.length > 0 ? steps[steps.length - 1].flag : start;
    const shared = getSharedFeatures(currentFlag, flag);

    if (shared.matchedCategoryCount < 2) {
      if (shared.matchedCategoryCount === 0) {
        set({
          errorMessage: `${flag.names.tr}, ${currentFlag.names.tr} ile ortak renk, biçim veya sembol içermiyor.`,
        });
      } else {
        const onlyCategory =
          shared.colors.length > 0
            ? 'Renk'
            : shared.layouts.length > 0
              ? 'Biçim'
              : 'Sembol';
        set({
          errorMessage: `${flag.names.tr} ile yalnızca ${onlyCategory} ortak — geçiş için Renk, Biçim ve Sembol kategorilerinden en az 2 tanesi ortak olmalı.`,
        });
      }
      return false;
    }

    const nextSteps: ChainStep[] = [...steps, { flag, sharedWithPrevious: shared }];

    if (flag.code === target.code) {
      set({
        steps: nextSteps,
        status: 'won',
        errorMessage: null,
        stats: {
          played: stats.played + 1,
          won: stats.won + 1,
          streak: stats.streak + 1,
        },
      });
      return true;
    }

    // Auto-complete if the newly added flag already connects to the target flag
    if (canLinkFlags(flag, target)) {
      const targetShared = getSharedFeatures(flag, target);
      set({
        steps: [
          ...nextSteps,
          { flag: target, sharedWithPrevious: targetShared, autoCompleted: true },
        ],
        status: 'won',
        errorMessage: null,
        stats: {
          played: stats.played + 1,
          won: stats.won + 1,
          streak: stats.streak + 1,
        },
      });
      return true;
    }

    set({
      steps: nextSteps,
      errorMessage: null,
    });
    return true;
  },

  undoLastStep() {
    const { status, steps } = get();
    if (status !== 'playing' || steps.length === 0) return;
    set({
      steps: steps.slice(0, -1),
      errorMessage: null,
    });
  },

  giveUp() {
    const { status, stats } = get();
    if (status !== 'playing') return;
    set({
      status: 'gave_up',
      errorMessage: null,
      stats: {
        played: stats.played + 1,
        won: stats.won,
        streak: 0,
      },
    });
  },

  clearError() {
    if (get().errorMessage) {
      set({ errorMessage: null });
    }
  },
}));
