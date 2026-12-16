import { create } from 'zustand';
import type { DailyPuzzlePayload } from '../../core/daily';
import {
  canLinkFlags,
  getSharedFeatures,
  pairKey,
  pickStartAndTarget,
  type SharedFeatures,
} from '../../core/flagChain';
import { ALL_FLAGS, getFlagByCode } from '../../core/flags';
import { useGameModeStore, type GameMode } from '../../core/gameMode';
import type { Flag } from '../../core/types';

export type ChainStatus = 'playing' | 'won' | 'gave_up';

export interface ChainStep {
  flag: Flag;
  sharedWithPrevious: SharedFeatures;
  autoCompleted?: boolean;
}

export type ChainError =
  | { type: 'already_used'; flagCode: string }
  | { type: 'no_shared_features'; flagCode: string; currentFlagCode: string }
  | { type: 'only_one_category'; flagCode: string; category: 'color' | 'layout' | 'symbol' };

const DAILY_STORAGE_KEY = 'flagsle.daily.chain';

interface PersistedDailyChain {
  date: string;
  stepCodes: string[];
  gaveUp?: boolean;
}

function loadDailyProgress(date: string): PersistedDailyChain | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedDailyChain;
    if (parsed && parsed.date === date && Array.isArray(parsed.stepCodes)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveDailyProgress(data: PersistedDailyChain) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function buildDailyChainState(daily: DailyPuzzlePayload): {
  start: Flag;
  target: Flag;
  optimalPath: Flag[];
  steps: ChainStep[];
  status: ChainStatus;
} {
  const pair = pickStartAndTarget(ALL_FLAGS, {
    forcedStart: daily.chainStartCode,
    forcedTarget: daily.chainTargetCode,
  });
  const saved = loadDailyProgress(daily.date);
  if (!saved) {
    return {
      start: pair.start,
      target: pair.target,
      optimalPath: pair.optimalPath,
      steps: [],
      status: 'playing',
    };
  }

  const steps: ChainStep[] = [];
  let status: ChainStatus = 'playing';

  for (const code of saved.stepCodes) {
    if (status !== 'playing') break;
    const flag = getFlagByCode(code);
    if (!flag) continue;
    if (flag.code === pair.start.code || steps.some((s) => s.flag.code === flag.code)) continue;
    const currentFlag = steps.length > 0 ? steps[steps.length - 1].flag : pair.start;
    const shared = getSharedFeatures(currentFlag, flag);
    if (shared.matchedCategoryCount < 2) continue;

    steps.push({ flag, sharedWithPrevious: shared });
    if (flag.code === pair.target.code) {
      status = 'won';
    } else if (canLinkFlags(flag, pair.target)) {
      const targetShared = getSharedFeatures(flag, pair.target);
      steps.push({ flag: pair.target, sharedWithPrevious: targetShared, autoCompleted: true });
      status = 'won';
    }
  }

  if (saved.gaveUp && status === 'playing') {
    status = 'gave_up';
  }

  return {
    start: pair.start,
    target: pair.target,
    optimalPath: pair.optimalPath,
    steps,
    status,
  };
}

interface ChainState {
  start: Flag;
  target: Flag;
  steps: ChainStep[];
  optimalPath: Flag[];
  status: ChainStatus;
  error: ChainError | null;
  roundNumber: number;
  activeMode: GameMode;
  activeDailyDate: string | null;
  stats: {
    played: number;
    won: number;
    streak: number;
  };
  syncMode: (mode: GameMode, daily: DailyPuzzlePayload) => void;
  startNewGame: (forcedStart?: string, forcedTarget?: string) => void;
  submitStep: (code: string) => boolean;
  undoLastStep: () => void;
  giveUp: () => void;
  clearError: () => void;
}

function getInitialChainState() {
  const { mode, daily } = useGameModeStore.getState();

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const forcedStart = params.get('start') ?? undefined;
    const forcedTarget = params.get('target') ?? undefined;
    if (forcedStart && forcedTarget) {
      const pair = pickStartAndTarget(ALL_FLAGS, { forcedStart, forcedTarget });
      return {
        start: pair.start,
        target: pair.target,
        optimalPath: pair.optimalPath,
        steps: [] as ChainStep[],
        status: 'playing' as ChainStatus,
        activeMode: 'endless' as GameMode,
        activeDailyDate: null as string | null,
      };
    }
  }

  if (mode === 'daily') {
    const restored = buildDailyChainState(daily);
    return {
      ...restored,
      activeMode: 'daily' as GameMode,
      activeDailyDate: daily.date,
    };
  }

  const pair = pickStartAndTarget(ALL_FLAGS);
  return {
    start: pair.start,
    target: pair.target,
    optimalPath: pair.optimalPath,
    steps: [] as ChainStep[],
    status: 'playing' as ChainStatus,
    activeMode: 'endless' as GameMode,
    activeDailyDate: null as string | null,
  };
}

const initial = getInitialChainState();

export const useChainStore = create<ChainState>((set, get) => ({
  start: initial.start,
  target: initial.target,
  steps: initial.steps,
  optimalPath: initial.optimalPath,
  status: initial.status,
  error: null,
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
        state.start.code === daily.chainStartCode &&
        state.target.code === daily.chainTargetCode
      ) {
        return;
      }
      const restored = buildDailyChainState(daily);
      set({
        ...restored,
        error: null,
        activeMode: 'daily',
        activeDailyDate: daily.date,
      });
      return;
    }

    if (state.activeMode !== 'endless') {
      const next = pickStartAndTarget(ALL_FLAGS, {
        excludePairKey: pairKey(state.start.code, state.target.code),
      });
      set((s) => ({
        start: next.start,
        target: next.target,
        steps: [],
        optimalPath: next.optimalPath,
        status: 'playing',
        error: null,
        activeMode: 'endless',
        activeDailyDate: null,
        roundNumber: s.roundNumber + 1,
      }));
    }
  },

  startNewGame(forcedStart?: string, forcedTarget?: string) {
    const { mode } = useGameModeStore.getState();
    if (mode === 'daily' && !forcedStart && !forcedTarget) return;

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
      error: null,
      roundNumber: state.roundNumber + 1,
    }));
  },

  submitStep(code: string) {
    const { status, start, target, steps, stats, activeMode, activeDailyDate } = get();
    if (status !== 'playing') return false;

    const flag = getFlagByCode(code);
    if (!flag) return false;

    if (flag.code === start.code || steps.some((s) => s.flag.code === flag.code)) {
      set({ error: { type: 'already_used', flagCode: flag.code } });
      return false;
    }

    const currentFlag = steps.length > 0 ? steps[steps.length - 1].flag : start;
    const shared = getSharedFeatures(currentFlag, flag);

    if (shared.matchedCategoryCount < 2) {
      if (shared.matchedCategoryCount === 0) {
        set({
          error: {
            type: 'no_shared_features',
            flagCode: flag.code,
            currentFlagCode: currentFlag.code,
          },
        });
      } else {
        const category =
          shared.colors.length > 0
            ? 'color'
            : shared.layouts.length > 0
              ? 'layout'
              : 'symbol';
        set({
          error: {
            type: 'only_one_category',
            flagCode: flag.code,
            category,
          },
        });
      }
      return false;
    }

    const nextSteps: ChainStep[] = [...steps, { flag, sharedWithPrevious: shared }];

    const persistSteps = (stepList: ChainStep[]) => {
      if (activeMode === 'daily' && activeDailyDate) {
        saveDailyProgress({
          date: activeDailyDate,
          stepCodes: stepList.filter((s) => !s.autoCompleted).map((s) => s.flag.code),
        });
      }
    };

    if (flag.code === target.code) {
      persistSteps(nextSteps);
      set({
        steps: nextSteps,
        status: 'won',
        error: null,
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
      const completedSteps: ChainStep[] = [
        ...nextSteps,
        { flag: target, sharedWithPrevious: targetShared, autoCompleted: true },
      ];
      persistSteps(completedSteps);
      set({
        steps: completedSteps,
        status: 'won',
        error: null,
        stats: {
          played: stats.played + 1,
          won: stats.won + 1,
          streak: stats.streak + 1,
        },
      });
      return true;
    }

    persistSteps(nextSteps);
    set({
      steps: nextSteps,
      error: null,
    });
    return true;
  },

  undoLastStep() {
    const { status, steps, activeMode, activeDailyDate } = get();
    if (status !== 'playing' || steps.length === 0) return;
    const nextSteps = steps.slice(0, -1);
    if (activeMode === 'daily' && activeDailyDate) {
      saveDailyProgress({
        date: activeDailyDate,
        stepCodes: nextSteps.filter((s) => !s.autoCompleted).map((s) => s.flag.code),
      });
    }
    set({
      steps: nextSteps,
      error: null,
    });
  },

  giveUp() {
    const { status, stats, steps, activeMode, activeDailyDate } = get();
    if (status !== 'playing') return;
    if (activeMode === 'daily' && activeDailyDate) {
      saveDailyProgress({
        date: activeDailyDate,
        stepCodes: steps.filter((s) => !s.autoCompleted).map((s) => s.flag.code),
        gaveUp: true,
      });
    }
    set({
      status: 'gave_up',
      error: null,
      stats: {
        played: stats.played + 1,
        won: stats.won,
        streak: 0,
      },
    });
  },

  clearError() {
    if (get().error) {
      set({ error: null });
    }
  },
}));
