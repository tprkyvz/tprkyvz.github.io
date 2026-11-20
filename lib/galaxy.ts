// Procedural ASCII barred spiral galaxy (Milky Way-like) for the hero. Pure, no DOM.

const INCLINATION = 0.62; // disk seen at an angle: screen y is squashed by this
const POS_ANGLE = -0.38; // tilt of the disk on screen, radians
const ROT_SPEED = 0.06; // rad/s, rigid rotation of bar + arms
const ARM_COUNT = 2;
const PITCH = 4.2; // how tightly the logarithmic arms wind
const ARM_SHARPNESS = 3;
const DISK_SCALE = 0.6;
const EDGE = 1.0; // disk radius in normalized units
const LIGHT_GAIN = 0.22;
const LIGHT_SIGMA = 0.2;
const STAR_DENSITY = 0.018; // fraction of cells that hold a field star
const TWINKLE_SPEED = 2.2;

/** Dark to light. Index 0 (space) is never drawn. */
export const RAMP = ' .:-=+*#%@';
const STAR_GLYPHS = '.+*';

function hash(x: number, y: number, n: number): number {
  let h = (x * 374761393 + y * 668265263 + n * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothstep(a: number, b: number, x: number): number {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

/** Galaxy surface brightness (0..~1.6) at disk-plane point (gx, gy) for rotation angle rot. */
export function galaxyDensity(gx: number, gy: number, rot: number): number {
  const r = Math.hypot(gx, gy);
  const core = Math.exp(-((r / 0.11) ** 2));
  const bulge = 0.5 * Math.exp(-((r / 0.28) ** 2));

  const c = Math.cos(-rot), s = Math.sin(-rot);
  const bx = gx * c - gy * s, by = gx * s + gy * c;
  const bar = 0.4 * Math.exp(-((bx / 0.34) ** 2) - ((by / 0.09) ** 2));

  const theta = Math.atan2(gy, gx) - rot;
  const phase = ARM_COUNT * theta - PITCH * Math.log(r + 0.04);
  const arm = (0.5 + 0.5 * Math.cos(phase)) ** ARM_SHARPNESS;
  const disk = Math.exp(-r / DISK_SCALE) * (1 - smoothstep(EDGE * 0.8, EDGE * 1.05, r));
  const arms = 1.7 * arm * disk * smoothstep(0.12, 0.3, r);
  const haze = 0.16 * disk;

  return core + bulge + bar + arms + haze;
}

/**
 * Returns `rows` strings of `cols` chars plus a parallel bright mask.
 * The frame is treated as square on screen (glyph aspect is handled by the caller via cols/rows).
 */
export function galaxyFrame(
  cols: number,
  rows: number,
  t: number,
  light: { x: number; y: number } | null,
): { lines: string[]; bright: boolean[][] } {
  const rot = t * ROT_SPEED;
  const pc = Math.cos(POS_ANGLE), ps = Math.sin(POS_ANGLE);
  const inv2s2 = 1 / (2 * LIGHT_SIGMA * LIGHT_SIGMA);
  const top = RAMP.length - 1;

  const lines: string[] = [];
  const bright: boolean[][] = [];
  for (let y = 0; y < rows; y++) {
    const ny = (y + 0.5) / rows;
    let line = '';
    const rowBright: boolean[] = [];
    for (let x = 0; x < cols; x++) {
      const nx = (x + 0.5) / cols;
      const u = nx * 2 - 1, v = ny * 2 - 1;
      // Screen -> disk plane: undo the on-screen tilt, then the inclination.
      const gx = (u * pc + v * ps) / 0.98;
      const gy = (-u * ps + v * pc) / (0.98 * INCLINATION);

      const grain = 0.75 + 0.5 * hash(x, y, 7);
      let b = galaxyDensity(gx, gy, rot) * grain;
      if (light) {
        const dx = nx - light.x, dy = ny - light.y;
        b += LIGHT_GAIN * Math.exp(-(dx * dx + dy * dy) * inv2s2) * Math.min(1, b * 4);
      }
      b = b > 1 ? 1 : b;
      const idx = Math.round(b * top);

      if (idx >= 1) {
        line += RAMP[idx];
        rowBright.push(idx >= 6);
        continue;
      }
      // Empty sky: sparse twinkling field stars, fading out toward the frame edge.
      const edgeFade = 1 - smoothstep(0.75, 1, Math.hypot(u, v));
      if (hash(x, y, 1) < STAR_DENSITY * edgeFade) {
        const tw = 0.5 + 0.5 * Math.sin(t * TWINKLE_SPEED * (0.5 + hash(x, y, 2)) + hash(x, y, 3) * 6.283);
        const g = Math.min(STAR_GLYPHS.length - 1, Math.floor(tw * STAR_GLYPHS.length));
        line += tw < 0.15 ? ' ' : STAR_GLYPHS[g];
        rowBright.push(tw > 0.85);
      } else {
        line += ' ';
        rowBright.push(false);
      }
    }
    lines.push(line);
    bright.push(rowBright);
  }
  return { lines, bright };
}
