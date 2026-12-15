import type { Flag } from './types';

export interface TargetProvider {
  /**
   * Selects a target flag for a new round.
   * Currently implemented locally via random selection for testing;
   * can be swapped with an async backend endpoint (`ApiTargetProvider`) later without touching UI code.
   */
  getNextTarget(flags: Flag[], options?: { excludeCode?: string; forcedCode?: string }): Promise<Flag>;
}

export class RandomLocalTargetProvider implements TargetProvider {
  async getNextTarget(
    flags: Flag[],
    options?: { excludeCode?: string; forcedCode?: string },
  ): Promise<Flag> {
    if (flags.length === 0) {
      throw new Error('Flag list is empty');
    }

    if (options?.forcedCode) {
      const found = flags.find((f) => f.code === options.forcedCode?.toLowerCase());
      if (found) return found;
    }

    const pool =
      options?.excludeCode && flags.length > 1
        ? flags.filter((f) => f.code !== options.excludeCode)
        : flags;

    const index = Math.floor(Math.random() * pool.length);
    return pool[index];
  }
}

export const defaultTargetProvider: TargetProvider = new RandomLocalTargetProvider();
