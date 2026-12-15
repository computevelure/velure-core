import { createHash } from 'node:crypto';

export const TASK = 'velure:text-analysis@1';

export function createResolver() {
  const cache = new Map();
  return {
    resolveText(input) {
      if (typeof input !== 'string') throw new TypeError('Expected a string');
      const id = createHash('sha256').update(JSON.stringify([TASK, input]), 'utf8').digest('hex');
      const previous = cache.get(id);
      if (previous) return { ...previous, mode: 'reuse' };
      const artifact = Object.freeze({ id, task: TASK, words: input.trim() ? input.trim().split(/\s+/u).length : 0, characters: Array.from(input).length });
      cache.set(id, artifact);
      return { ...artifact, mode: 'execute' };
    },
    get size() { return cache.size; },
    clear() { cache.clear(); }
  };
}
