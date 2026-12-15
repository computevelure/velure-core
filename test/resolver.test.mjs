import test from 'node:test';
import assert from 'node:assert/strict';
import { createResolver } from '../src/resolver.mjs';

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
