import test from 'node:test';
import assert from 'node:assert/strict';
import { galaxyDensity, galaxyFrame, RAMP } from './galaxy.ts';

const C = 60;
const R = 36;

test('frame has the requested shape', () => {
  const { lines, bright } = galaxyFrame(C, R, 0, null);
  assert.equal(lines.length, R);
  assert.equal(bright.length, R);
  for (const l of lines) assert.equal(l.length, C);
  for (const row of bright) assert.equal(row.length, C);
});

test('core is the densest glyph and the corners are empty sky', () => {
  const { lines } = galaxyFrame(C, R, 0, null);
  const center = lines[Math.floor(R / 2)][Math.floor(C / 2)];
  assert.equal(center, RAMP[RAMP.length - 1]);
  assert.equal(lines[0][0], ' ');
  assert.equal(lines[R - 1][C - 1], ' ');
});

test('density falls off from core to outer disk', () => {
  assert.ok(galaxyDensity(0, 0, 0) > galaxyDensity(0.5, 0, 0));
  assert.ok(galaxyDensity(0.5, 0, 0) > galaxyDensity(1.5, 0, 0));
  assert.ok(galaxyDensity(1.5, 0, 0) < 0.01);
});

test('galaxy rotates over time', () => {
  assert.notDeepEqual(galaxyFrame(C, R, 0, null).lines, galaxyFrame(C, R, 10, null).lines);
});

test('output is deterministic for the same t', () => {
  const light = { x: 0.4, y: 0.6 };
  assert.deepEqual(galaxyFrame(C, R, 3.3, light), galaxyFrame(C, R, 3.3, light));
});
