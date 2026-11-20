import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraAt, diskSurface, galaxyFrame, RAMP, shadeRay } from './galaxy.ts';

const C = 60;
const R = 36;

test('frame has the requested shape', () => {
  const { lines, tone } = galaxyFrame(C, R, 0, null);
  assert.equal(lines.length, R);
  assert.equal(tone.length, R);
  for (const l of lines) assert.equal(l.length, C);
  for (const row of tone) assert.equal(row.length, C);
});

test('core is the densest glyph and bright', () => {
  const { lines, tone } = galaxyFrame(C, R, 0, null);
  const cy = Math.floor(R / 2), cx = Math.floor(C / 2);
  assert.equal(lines[cy][cx], RAMP[RAMP.length - 1]);
  assert.equal(tone[cy][cx], 3); // warm-white core highlight
});

test('disk brightness falls off from centre to outside the disk', () => {
  assert.ok(diskSurface(0.05, 0, 0) > diskSurface(0.6, 0, 0));
  assert.ok(diskSurface(1.5, 0, 0) < 0.001);
});

test('dust darkens the near side of the bulge more than the far side', () => {
  const cam = cameraAt(4, null);
  // v > 0 (lower half of the screen) is the side of the disk nearest the camera.
  const near = shadeRay(0, 0.15, cam), far = shadeRay(0, -0.15, cam);
  assert.ok(near < far, `near ${near} should be darker than far ${far}`);
  assert.ok(near < shadeRay(0, 0.15, cam, false));
});

test('pointer orbits the camera', () => {
  const a = cameraAt(2, { x: 0.5, y: 0.5 });
  const b = cameraAt(2, { x: 0.9, y: 0.1 });
  assert.notEqual(a.incl, b.incl);
  assert.notEqual(a.azimuth, b.azimuth);
  assert.deepEqual(cameraAt(2, null), a);
});

test('galaxy moves over time', () => {
  assert.notDeepEqual(galaxyFrame(C, R, 0, null).lines, galaxyFrame(C, R, 10, null).lines);
});

test('output is deterministic for the same t', () => {
  const p = { x: 0.4, y: 0.6 };
  assert.deepEqual(galaxyFrame(C, R, 3.3, p), galaxyFrame(C, R, 3.3, p));
});
