// Volumetric ASCII barred spiral galaxy (Milky Way-like) for the hero. Pure, no DOM.
//
// Each character cell casts (2x2 supersampled) perspective rays from a camera orbiting the galaxy:
// - the stellar disk (bar, two major + two minor log-spiral arms, clumpy star-forming knots)
//   is a thin sheet hit once per ray, brightened by the slant path through it;
// - the bulge is a 3D ellipsoid sampled along the ray, so it rises above the disk;
// - dust lanes on the arms' inner edges absorb light coming from behind the disk,
//   which darkens the near side of the bulge;
// - field stars are 3D points projected with the same camera, giving parallax.

const CAM_DIST = 3.2;
const VIEW_HALF = 1.12; // world half-extent visible at the galaxy centre
const INCL_BASE = 0.95; // rad from face-on (~54 deg)
const INCL_SWAY = 0.08;
const INCL_SWAY_SPEED = 0.09; // rad/s
const ROLL = -0.42; // on-screen tilt of the disk
const SPIN_SPEED = 0.045; // rad/s, rigid rotation of bar + arms
const ORBIT_SPEED = 0.02; // rad/s, camera azimuth drift (moves the star field)
const POINTER_TILT = 0.32; // rad of inclination per unit pointer offset
const POINTER_YAW = 0.6; // rad of azimuth per unit pointer offset

const PITCH = 3.6; // how tightly the logarithmic arms wind
const MAJOR_SHARPNESS = 4;
const MINOR_GAIN = 0.4;
const DISK_SCALE = 0.48;
const EDGE = 1.0;
const DISK_GAIN = 0.62;
const MAX_SLANT = 2.4;
const DUST_GAIN = 1.4;
const DUST_ARM_SHIFT = -0.75; // rad: dust sits on the inner (trailing) edge of each arm
const KNOT_SCALE = 7; // noise frequency of star-forming clumps
const BULGE_STEPS = 10;
const BULGE_SPAN = 0.6;
const BULGE_SKIP2 = 0.55 * 0.55; // squared closest-approach distance beyond which the bulge is skipped
const GAMMA = 0.9; // lifts the faint outskirts

const STAR_COUNT = 110;
const STAR_BOX = 2.4;
const TWINKLE_SPEED = 1.6;

/** Dark to light. Index 0 (space) is never drawn. */
export const RAMP = ' ·.:-+*#%@';
const STAR_GLYPHS = '·.+*';

/** Per-cell colour tone: 0 = faint, 1 = dim, 2 = amber, 3 = core highlight. */
export type Tone = 0 | 1 | 2 | 3;

export interface Camera {
  incl: number;
  roll: number;
  azimuth: number;
  spin: number;
}

function hash(x: number, y: number, n: number): number {
  let h = (x * 374761393 + y * 668265263 + n * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothstep(a: number, b: number, x: number): number {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

/** Smooth 2D value noise in 0..1. */
export function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function diskProfile(r: number): number {
  return Math.exp(-r / DISK_SCALE) * (1 - smoothstep(EDGE * 0.78, EDGE * 1.05, r));
}

/** Spiral phase at a point given in the galaxy's co-rotating frame. */
function spiralPhase(rx: number, ry: number, r: number): number {
  return 2 * Math.atan2(ry, rx) - PITCH * Math.log(r + 0.04);
}

/** In-plane surface brightness of the disk (bar + arms + knots + haze). */
export function diskSurface(gx: number, gy: number, spin: number): number {
  const c = Math.cos(-spin), s = Math.sin(-spin);
  const rx = gx * c - gy * s, ry = gx * s + gy * c; // co-rotating frame
  const r = Math.hypot(rx, ry);
  const disk = diskProfile(r);
  const bar = 0.45 * Math.exp(-((rx / 0.3) ** 2) - ((ry / 0.085) ** 2));

  const phase = spiralPhase(rx, ry, r);
  const major = (0.5 + 0.5 * Math.cos(phase)) ** MAJOR_SHARPNESS;
  const minor = MINOR_GAIN * (0.5 + 0.5 * Math.cos(phase + Math.PI / 2 + 0.4)) ** (MAJOR_SHARPNESS + 2);
  // Clumps travel with the arms because the noise lives in the co-rotating frame.
  const n = valueNoise(rx * KNOT_SCALE + 50, ry * KNOT_SCALE + 50, 5);
  const knots = 0.55 + 0.9 * n * n;
  const arms = 2.6 * (major + minor) * knots * disk * smoothstep(0.1, 0.28, r);

  return bar + arms + 0.05 * disk;
}

/** In-plane dust column density (0 in the very centre). */
export function dustSurface(gx: number, gy: number, spin: number): number {
  const c = Math.cos(-spin), s = Math.sin(-spin);
  const rx = gx * c - gy * s, ry = gx * s + gy * c;
  const r = Math.hypot(rx, ry);
  const lane = (0.5 + 0.5 * Math.cos(spiralPhase(rx, ry, r) + DUST_ARM_SHIFT)) ** 6;
  const patchy = 0.6 + 0.8 * valueNoise(rx * 9 + 20, ry * 9 + 20, 9);
  return lane * patchy * diskProfile(r) * smoothstep(0.1, 0.22, r);
}

/** 3D bulge emissivity at galaxy-space point. */
export function bulgeDensity(x: number, y: number, z: number): number {
  const r2 = x * x + y * y;
  return 5 * Math.exp(-(r2 + z * z) / 0.008) + 1.4 * Math.exp(-(r2 + (z / 0.6) ** 2) / 0.06);
}

/** Camera for time t; pointer offset (-0.5..0.5 per axis) orbits it. */
export function cameraAt(t: number, pointer: { x: number; y: number } | null): Camera {
  const px = pointer ? pointer.x - 0.5 : 0;
  const py = pointer ? pointer.y - 0.5 : 0;
  return {
    incl: INCL_BASE + INCL_SWAY * Math.sin(t * INCL_SWAY_SPEED) - py * POINTER_TILT,
    roll: ROLL,
    azimuth: t * ORBIT_SPEED + px * POINTER_YAW,
    spin: t * SPIN_SPEED,
  };
}

/**
 * Light reaching the camera through screen point (u, v), both in -1..1, v pointing down.
 * Camera space: eye at (0, 0, CAM_DIST) looking toward -z.
 * Galaxy space: X = px, Y = py cos i + pz sin i, Z = -py sin i + pz cos i.
 */
export function shadeRay(u: number, v: number, cam: Camera, dust = true): number {
  const k = VIEW_HALF / CAM_DIST;
  const cr = Math.cos(-cam.roll), sr = Math.sin(-cam.roll);
  const dxc = (u * cr - v * sr) * k, dyc = (u * sr + v * cr) * k, dzc = -1;
  const ci = Math.cos(cam.incl), si = Math.sin(cam.incl);
  const oY = CAM_DIST * si, oZ = CAM_DIST * ci;
  const dY = dyc * ci + dzc * si, dZ = -dyc * si + dzc * ci;
  // Camera azimuth = rotating the galaxy the other way around its axis.
  const ca = Math.cos(cam.azimuth), sa = Math.sin(cam.azimuth);
  const ox = -oY * sa, oy = oY * ca;
  const dx = dxc * ca - dY * sa, dy = dxc * sa + dY * ca;

  // Thin disk: one hit where the ray crosses Z = 0.
  let diskLight = 0, tau = 0, sHit = Infinity;
  if (dZ < 0) {
    sHit = -oZ / dZ;
    const gx = ox + sHit * dx, gy = oy + sHit * dy;
    const len = Math.hypot(dx, dy, dZ);
    const slant = Math.min(MAX_SLANT, len / -dZ);
    diskLight = DISK_GAIN * slant * diskSurface(gx, gy, cam.spin);
    if (dust) tau = DUST_GAIN * slant * dustSurface(gx, gy, cam.spin);
  }

  // Bulge: march around the ray's closest approach to the centre.
  const dd = dx * dx + dy * dy + dZ * dZ;
  const sc = -(ox * dx + oy * dy + oZ * dZ) / dd;
  const step = (2 * BULGE_SPAN) / BULGE_STEPS / Math.sqrt(dd);
  let front = 0, back = 0;
  // Skip the march for rays that pass far from the centre (bulge is ~0 there).
  const mx = ox + sc * dx, my = oy + sc * dy, mz = oZ + sc * dZ;
  const steps = mx * mx + my * my + mz * mz > BULGE_SKIP2 ? 0 : BULGE_STEPS;
  for (let n = 0; n < steps; n++) {
    const s = sc + (n + 0.5 - BULGE_STEPS / 2) * step;
    const e = bulgeDensity(ox + s * dx, oy + s * dy, oZ + s * dZ);
    if (s < sHit) front += e; else back += e;
  }
  const norm = (2 * BULGE_SPAN) / BULGE_STEPS;
  return front * norm + diskLight * Math.exp(-tau * 0.5) + back * norm * Math.exp(-tau);
}

interface Star { x: number; y: number; z: number; seed: number }

const STARS: Star[] = Array.from({ length: STAR_COUNT }, (_, n) => ({
  x: (hash(n, 1, 11) * 2 - 1) * STAR_BOX,
  y: (hash(n, 2, 11) * 2 - 1) * STAR_BOX,
  z: (hash(n, 3, 11) * 2 - 1) * STAR_BOX * 0.6,
  seed: hash(n, 4, 11),
}));

/**
 * Returns `rows` strings of `cols` chars plus a parallel tone grid.
 * The frame is square on screen (glyph aspect is handled by the caller via cols/rows).
 */
export function galaxyFrame(
  cols: number,
  rows: number,
  t: number,
  pointer: { x: number; y: number } | null,
): { lines: string[]; tone: Tone[][] } {
  const cam = cameraAt(t, pointer);
  const top = RAMP.length - 1;
  const chars: string[][] = [];
  const tone: Tone[][] = [];
  const hu = 0.5 / cols, hv = 0.5 / rows; // quarter-cell offsets in -1..1 units

  for (let y = 0; y < rows; y++) {
    const v = ((y + 0.5) / rows) * 2 - 1;
    const rowChars: string[] = [];
    const rowTone: Tone[] = [];
    for (let x = 0; x < cols; x++) {
      const u = ((x + 0.5) / cols) * 2 - 1;
      // 2x2 supersampling for soft edges.
      let b = 0.25 * (
        shadeRay(u - hu, v - hv, cam) + shadeRay(u + hu, v - hv, cam) +
        shadeRay(u - hu, v + hv, cam) + shadeRay(u + hu, v + hv, cam)
      );
      b = b > 1 ? 1 : b ** GAMMA;
      const idx = Math.round(b * top);
      rowChars.push(RAMP[idx]);
      rowTone.push(idx === top ? 3 : idx >= 6 ? 2 : idx >= 3 ? 1 : 0);
    }
    chars.push(rowChars);
    tone.push(rowTone);
  }

  // Field stars: same camera, perspective projection; nearer stars are bigger and brighter.
  const ca = Math.cos(cam.azimuth), sa = Math.sin(cam.azimuth);
  const ci = Math.cos(cam.incl), si = Math.sin(cam.incl);
  const cr = Math.cos(cam.roll), sr = Math.sin(cam.roll);
  const k = VIEW_HALF / CAM_DIST;
  for (const st of STARS) {
    const X = st.x * ca + st.y * sa, Y = -st.x * sa + st.y * ca, Z = st.z;
    const py = Y * ci - Z * si, pz = Y * si + Z * ci;
    const depth = CAM_DIST - pz;
    if (depth < 0.4) continue;
    const su = X / (depth * k), sv = py / (depth * k);
    const u = su * cr - sv * sr, v = su * sr + sv * cr;
    if (Math.hypot(u, v) > 1.02) continue;
    const cx = Math.floor(((u + 1) / 2) * cols), cy = Math.floor(((v + 1) / 2) * rows);
    if (cx < 0 || cy < 0 || cx >= cols || cy >= rows || chars[cy][cx] !== ' ') continue;
    const near = Math.min(1, Math.max(0, (CAM_DIST + 1.2 - depth) / 2.4)); // 0 far .. 1 near
    const tw = 0.55 + 0.45 * Math.sin(t * TWINKLE_SPEED * (0.5 + st.seed) + st.seed * 6.283);
    const level = near * 0.7 + tw * 0.3;
    if (level < 0.2) continue;
    chars[cy][cx] = STAR_GLYPHS[Math.min(STAR_GLYPHS.length - 1, Math.floor(level * STAR_GLYPHS.length))];
    tone[cy][cx] = level > 0.8 ? 2 : level > 0.45 ? 1 : 0;
  }

  return { lines: chars.map((r) => r.join('')), tone };
}
