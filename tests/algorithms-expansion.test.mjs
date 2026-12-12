import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VISUALIZERS,
  getFrames,
  selectionFrames,
  insertionFrames,
  mergeFrames,
  quickFrames,
  linearFrames,
  twoPointersFrames,
  slidingWindowFrames,
  prefixSumFrames
} from '../assets/js/algorithms.js';
import { createSimulation, clampFrameIndex, frameProgress } from '../assets/js/visualizers/engine.js';

const sorted = values => [...values].sort((a, b) => a - b);
const sample = [8, 3, 6, 2, 9, 5, 1];

for (const [name, algorithm] of [
  ['Selection Sort', selectionFrames],
  ['Insertion Sort', insertionFrames],
  ['Merge Sort', mergeFrames],
  ['Quick Sort', quickFrames]
]) {
  test(`${name}: sorts correctly without mutating input`, () => {
    for (const values of [sample, [4], [2, 2, 1, 1], [9, 8, 7, 6, 5], [0, 999, 0, 10]]) {
      const original = [...values];
      const frames = algorithm(values);
      assert.deepEqual(frames.at(-1).array, sorted(values));
      assert.deepEqual(values, original);
      assert.ok(frames.length >= 2);
    }
  });
}

test('Linear Search: finds first matching value and reports absent target', () => {
  const found = linearFrames([7, 2, 7, 4], 7).at(-1);
  assert.equal(found.found, true);
  assert.deepEqual(found.active, [0]);
  assert.equal(linearFrames([1, 2, 3], 9).at(-1).found, false);
});

test('Two Pointers: finds pair in sorted copy and preserves original input', () => {
  const input = [8, 1, 6, 3, 9, 2];
  const frames = twoPointersFrames(input, 10);
  assert.equal(frames.at(-1).found, true);
  assert.deepEqual(frames.at(-1).pair, [0, 5]);
  assert.deepEqual(input, [8, 1, 6, 3, 9, 2]);
  assert.equal(twoPointersFrames([1, 2, 4], 20).at(-1).found, false);
});

test('Sliding Window: validates k and returns maximum fixed-length window sum', () => {
  const frames = slidingWindowFrames([2, 1, 5, 1, 3, 2], 3);
  assert.equal(frames.at(-1).bestSum, 9);
  assert.deepEqual(frames.at(-1).bestWindow, [2, 4]);
  assert.throws(() => slidingWindowFrames([1, 2], 0));
  assert.throws(() => slidingWindowFrames([1, 2], 3));
  assert.equal(getFrames('sliding-window', [5]).at(-1).bestSum, 5);
});

test('Prefix Sum: builds prefix values and answers inclusive range query', () => {
  const frames = prefixSumFrames([2, 1, 5, 1, 3, 2], 1, 4);
  assert.deepEqual(frames.at(-2).array, [0, 2, 3, 8, 9, 12, 14]);
  assert.equal(frames.at(-1).result, 10);
  assert.throws(() => prefixSumFrames([1, 2, 3], 2, 1));
  assert.throws(() => prefixSumFrames([1, 2, 3], 0, 3));
});

test('Visualizer registry and simulation engine: IDs are unique and frames are valid', () => {
  const ids = VISUALIZERS.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(createSimulation(id, sample, 6).frames.length >= 2, id);
  assert.equal(clampFrameIndex(-1, 4), 0);
  assert.equal(clampFrameIndex(99, 4), 3);
  assert.equal(frameProgress(1, 5), 25);
  assert.equal(frameProgress(0, 1), 100);
  assert.throws(() => createSimulation('unknown', sample, 6));
});

test('Legacy getFrames API remains compatible for original visualizers', () => {
  for (const id of ['bubble', 'binary', 'stack', 'bfs', 'dfs']) {
    assert.ok(getFrames(id).length >= 2);
  }
});

test('All visualizers: pseudocode line references stay in range', () => {
  for (const metadata of VISUALIZERS) {
    const simulation = createSimulation(metadata.id, sample, 6, metadata.id === 'prefix-sum'
      ? { rangeStart: 1, rangeEnd: 4 }
      : metadata.id === 'sliding-window' ? { windowSize: 3 } : {});
    for (const [index, frame] of simulation.frames.entries()) {
      assert.ok(Number.isInteger(frame.line), `${metadata.id} frame ${index} has a non-integer line`);
      assert.ok(frame.line >= 0 && frame.line < metadata.pseudo.length,
        `${metadata.id} frame ${index} points to pseudocode line ${frame.line}/${metadata.pseudo.length}`);
      if (frame.type === 'bars') {
        for (const activeIndex of frame.active || []) {
          assert.ok(activeIndex >= 0 && activeIndex < frame.array.length, `${metadata.id} invalid active index`);
        }
      }
    }
  }
});

test('Sorting algorithms: deterministic randomized property checks', () => {
  let seed = 20261204;
  const random = max => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed % max;
  };
  const algorithms = [selectionFrames, insertionFrames, mergeFrames, quickFrames];
  for (let length = 1; length <= 24; length += 1) {
    const values = Array.from({ length }, () => random(1000));
    for (const algorithm of algorithms) {
      const before = [...values];
      assert.deepEqual(algorithm(values).at(-1).array, sorted(values));
      assert.deepEqual(values, before);
    }
  }
});
