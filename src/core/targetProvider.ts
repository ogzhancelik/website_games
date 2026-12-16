import type { Flag } from './types';

export interface CodedEntity {
  code: string;
}

export interface TargetProvider<T extends CodedEntity = Flag> {
  /**
   * Selects a target entity for a new round.
   * Currently implemented locally via random selection for testing;
   * can be swapped with an async backend endpoint (`ApiTargetProvider`) later without touching UI code.
   */
  getNextTarget(items: T[], options?: { excludeCode?: string; forcedCode?: string }): Promise<T>;
}

export class RandomLocalTargetProvider<T extends CodedEntity = Flag> implements TargetProvider<T> {
  async getNextTarget(
    items: T[],
    options?: { excludeCode?: string; forcedCode?: string },
  ): Promise<T> {
    if (items.length === 0) {
      throw new Error('Target list is empty');
    }

    if (options?.forcedCode) {
      const found = items.find((item) => item.code === options.forcedCode?.toLowerCase());
      if (found) return found;
    }

    const pool =
      options?.excludeCode && items.length > 1
        ? items.filter((item) => item.code !== options.excludeCode)
        : items;

    const index = Math.floor(Math.random() * pool.length);
    return pool[index];
  }
}

export const defaultTargetProvider: TargetProvider<Flag> = new RandomLocalTargetProvider<Flag>();
