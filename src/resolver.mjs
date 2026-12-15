import { createHash } from 'node:crypto';

export const TASK = 'velure:text-analysis@1';
export const SCHEMA = 'velure:artifact@1';
const hash = value => createHash('sha256').update(JSON.stringify(value), 'utf8').digest('hex');
const hex = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);

export function identifyText(input) {
  if (typeof input !== 'string') throw new TypeError('Expected a string');
  return hash([TASK, input]);
}

function digest(artifact) {
  return hash([artifact.schema, artifact.id, artifact.task, artifact.words, artifact.characters]);
}

export function verifyArtifact(artifact) {
  if (!artifact || artifact.schema !== SCHEMA || artifact.task !== TASK ||
      !hex(artifact.id) || !hex(artifact.outputDigest) ||
      !Number.isSafeInteger(artifact.words) || artifact.words < 0 ||
      !Number.isSafeInteger(artifact.characters) || artifact.characters < artifact.words) return false;
  return digest(artifact) === artifact.outputDigest;
}

export function createResolver({ maxEntries = 1024 } = {}) {
  if (!Number.isSafeInteger(maxEntries) || maxEntries < 1) throw new RangeError('maxEntries must be positive');
  const cache = new Map();
  let executions = 0, reuses = 0, evictions = 0;
  return {
    resolveText(input) {
      const id = identifyText(input);
      const previous = cache.get(id);
      if (previous) {
        cache.delete(id);
        cache.set(id, previous);
        reuses++;
        return { ...previous, mode: 'reuse' };
      }
      const artifact = { schema: SCHEMA, id, task: TASK,
        words: input.trim() ? input.trim().split(/\s+/u).length : 0,
        characters: Array.from(input).length };
      artifact.outputDigest = digest(artifact);
      if (cache.size >= maxEntries) {
        cache.delete(cache.keys().next().value);
        evictions++;
      }
      cache.set(id, Object.freeze(artifact));
      executions++;
      return { ...artifact, mode: 'execute' };
    },
    get size() { return cache.size; },
    get stats() { return { executions, reuses, evictions, size: cache.size }; },
    clear() { cache.clear(); executions = reuses = evictions = 0; }
  };
}
