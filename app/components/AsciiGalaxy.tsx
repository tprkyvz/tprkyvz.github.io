'use client';

import { useEffect, useRef } from 'react';
import { galaxyFrame } from '../../lib/galaxy';
import styles from './AsciiGalaxy.module.css';

const COLS = 66;
const CHAR_ASPECT = 0.6; // monospace glyph width / line height
const ROWS = Math.round(COLS * CHAR_ASPECT); // square overall
const FRAME_MS = 1000 / 20;
const BRIGHT = '#F0BA57';
const DIM = 'rgba(240, 186, 87, 0.42)';
const STATIC_T = 4;
const EASE = 0.12;

export default function AsciiGalaxy({ className }: { className?: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrapper || !canvas || !ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const font = getComputedStyle(canvas).fontFamily || 'monospace';

    let raf = 0;
    let last = 0;
    let lastT = STATIC_T;
    let visible = true;
    let disposed = false;
    let pointer: { x: number; y: number } | null = null;
    let light: { x: number; y: number } | null = null;
    let cellW = 0;
    let cellH = 0;

    const resize = () => {
      const size = wrapper.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      cellW = canvas.width / COLS;
      cellH = canvas.height / ROWS;
      ctx.font = `${cellH * 0.92}px ${font}`;
      ctx.textBaseline = 'top';
    };

    const draw = (t: number) => {
      lastT = t;
      const { lines, bright } = galaxyFrame(COLS, ROWS, t, light);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < ROWS; y++) {
        const line = lines[y];
        const row = bright[y];
        for (let x = 0; x < COLS; x++) {
          const ch = line[x];
          if (ch === ' ') continue;
          ctx.fillStyle = row[x] ? BRIGHT : DIM;
          ctx.fillText(ch, x * cellW, y * cellH);
        }
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      last = now;
      // Light eases toward the pointer and fades out (null) when it leaves.
      if (pointer) {
        light = light ?? { ...pointer };
        light.x += (pointer.x - light.x) * EASE;
        light.y += (pointer.y - light.y) * EASE;
      } else {
        light = null;
      }
      draw(now / 1000);
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    // Single source of truth for running vs. paused state.
    const sync = () => {
      stop();
      if (mq.matches) {
        light = null;
        draw(STATIC_T);
      } else if (visible && !document.hidden) {
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = wrapper.getBoundingClientRect();
      pointer = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };
    const onLeave = () => { pointer = null; };

    resize();
    const ro = new ResizeObserver(() => { resize(); draw(lastT); });
    ro.observe(wrapper);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    });
    io.observe(wrapper);
    document.addEventListener('visibilitychange', sync);
    mq.addEventListener('change', sync);
    wrapper.addEventListener('pointermove', onMove);
    wrapper.addEventListener('pointerleave', onLeave);
    // Redraw once the web font is in, so a static frame never keeps fallback glyphs.
    document.fonts?.ready.then(() => { if (!disposed) { resize(); draw(lastT); } });
    sync();

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      mq.removeEventListener('change', sync);
      wrapper.removeEventListener('pointermove', onMove);
      wrapper.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={wrapperRef} className={`${styles.wrapper} ascii-galaxy ${className ?? ''}`} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
