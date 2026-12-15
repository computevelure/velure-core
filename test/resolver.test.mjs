import test from 'node:test';
import assert from 'node:assert/strict';
import { createResolver, identifyText, verifyArtifact } from '../src/resolver.mjs';

test('exact-match reuse and changed-input miss', () => {
  const r = createResolver();
  const first = r.resolveText('Velure Compute');
  assert.equal(first.mode, 'execute');
  assert.match(first.id, /^[a-f0-9]{64}$/);
  assert.equal(first.words, 2);
  assert.equal(first.characters, 14);
  assert.deepEqual(r.resolveText('Velure Compute'), { ...first, mode: 'reuse' });
  const changed = r.resolveText('Velure Compute!');
  assert.notEqual(changed.id, first.id);
  assert.equal(changed.mode, 'execute');
  assert.equal(r.size, 2);
});
test('handles empty input and Unicode; isolates cache and outputs', () => {
  const r = createResolver();
  assert.equal(r.resolveText('').words, 0);
  assert.equal(r.resolveText('😀').characters, 1);
  const a = r.resolveText('abc');
  a.words = 99;
  assert.equal(r.resolveText('abc').words, 1);
  assert.equal(createResolver().resolveText('abc').mode, 'execute');
  assert.throws(() => r.resolveText(42), TypeError);
  r.clear();
  assert.equal(r.size, 0);
});

test('stable identity and integrity across instances', () => {
  const a = createResolver().resolveText('hello world');
  const b = createResolver().resolveText('hello world');
  assert.equal(a.id, identifyText('hello world'));
  assert.equal(a.outputDigest, b.outputDigest);
  assert.equal(verifyArtifact(a), true);
  assert.equal(verifyArtifact({ ...a, words: 1 }), false);
  assert.equal(verifyArtifact({ ...a, id: '0'.repeat(64) }), false);
  assert.equal(verifyArtifact(null), false);
  assert.notEqual(a.id, identifyText('hello world '));
});
test('bounded least recently used cache and counters', () => {
  const r = createResolver({ maxEntries: 2 });
  r.resolveText('a'); r.resolveText('b'); r.resolveText('a'); r.resolveText('c');
  assert.deepEqual(r.stats, { executions: 3, reuses: 1, evictions: 1, size: 2 });
  assert.equal(r.resolveText('b').mode, 'execute');
  r.clear();
  assert.deepEqual(r.stats, { executions: 0, reuses: 0, evictions: 0, size: 0 });
  assert.throws(() => createResolver({ maxEntries: 0 }), RangeError);
});
