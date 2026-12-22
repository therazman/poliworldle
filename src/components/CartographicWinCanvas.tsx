import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  shape: 'diamond' | 'square' | 'tick' | 'ring';
  delay: number;
  life: number;
}

interface CartographicWinCanvasProps {
  /** Incrementing trigger ID to run a fresh celebration */
  triggerId: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export function CartographicWinCanvas({ triggerId }: CartographicWinCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (triggerId <= 0) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const styles = getComputedStyle(document.documentElement);
    const green = styles.getPropertyValue('--tile-green').trim() || '#1a6346';
    const success = styles.getPropertyValue('--success').trim() || '#17593f';
    const gold = styles.getPropertyValue('--accent-gold').trim() || '#7b5312';
    const accent = styles.getPropertyValue('--accent-text').trim() || '#1b4b6b';

    const palette = [green, gold, success, accent, gold];
    const shapes: Particle['shape'][] = ['diamond', 'square', 'tick', 'ring'];

    const cx = width / 2;
    const cy = height / 2;
    const baseRadius = Math.min(width, height) * 0.36;

    // 40 deterministic-feeling radial editorial cartographic particles
    const particles: Particle[] = Array.from({ length: 40 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 40 + (Math.random() - 0.5) * 0.18;
      const speed = 135 + Math.random() * 195;
      return {
        x: cx + Math.cos(angle) * (baseRadius * 0.18),
        y: cy + Math.sin(angle) * (baseRadius * 0.18),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3.5 + Math.random() * 4.5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
        color: palette[i % palette.length],
        shape: shapes[i % shapes.length],
        delay: Math.random() * 90,
        life: 900 + Math.random() * 550,
      };
    });

    const TOTAL_MS = 1600;
    const start = performance.now();
    let prevTime = start;
    let rafId = 0;

    const draw = (now: number) => {
      const elapsed = now - start;
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Expanding emerald shockwave ring (0 -> 850ms)
      if (elapsed < 850) {
        const p = easeOutCubic(Math.min(1, elapsed / 850));
        const r = baseRadius * (0.45 + p * 0.95);
        const alpha = (1 - p) * 0.75;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = green;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.5 * (1 - p * 0.5);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Sweeping brass-gold compass arc (60 -> 1050ms)
      if (elapsed >= 60 && elapsed < 1050) {
        const tArc = (elapsed - 60) / 990;
        const sweep = easeOutQuart(Math.min(1, tArc * 1.45));
        const fade = tArc > 0.6 ? 1 - (tArc - 0.6) / 0.4 : 1;
        const r = baseRadius * (0.98 + easeOutCubic(tArc) * 0.14);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sweep);
        ctx.strokeStyle = gold;
        ctx.globalAlpha = Math.max(0, fade * 0.85);
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }

      // 3. Four survey corner brackets snapping inward (0 -> 1050ms)
      if (elapsed < 1050) {
        const tB = elapsed / 1050;
        const lock = easeOutQuart(Math.min(1, tB * 2.4));
        const fade = tB > 0.62 ? 1 - (tB - 0.62) / 0.38 : Math.min(1, tB * 5);
        const half = baseRadius * (1.28 - lock * 0.24);
        const leg = 14;
        ctx.save();
        ctx.strokeStyle = green;
        ctx.globalAlpha = Math.max(0, fade * 0.88);
        ctx.lineWidth = 2;
        ctx.lineCap = 'square';

        const corners: [number, number, number, number][] = [
          [cx - half, cy - half, 1, 1],
          [cx + half, cy - half, -1, 1],
          [cx - half, cy + half, 1, -1],
          [cx + half, cy + half, -1, -1],
        ];
        for (const [x, y, sx, sy] of corners) {
          ctx.beginPath();
          ctx.moveTo(x + sx * leg, y);
          ctx.lineTo(x, y);
          ctx.lineTo(x, y + sy * leg);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Radial editorial cartographic particles
      const drag = Math.pow(0.18, dt);
      for (const pt of particles) {
        const ptElapsed = elapsed - pt.delay;
        if (ptElapsed <= 0 || ptElapsed >= pt.life) continue;

        pt.vx *= drag;
        pt.vy = pt.vy * drag + 115 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rotation += pt.vRot * dt;

        const progress = ptElapsed / pt.life;
        const alpha =
          progress < 0.12
            ? progress / 0.12
            : Math.max(0, 1 - Math.pow((progress - 0.12) / 0.88, 1.5));

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rotation);
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = pt.color;

        const s = pt.size;
        if (pt.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.72, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.72, 0);
          ctx.closePath();
          ctx.fill();
        } else if (pt.shape === 'square') {
          ctx.fillRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
        } else if (pt.shape === 'tick') {
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-s * 0.85, 0);
          ctx.lineTo(s * 0.85, 0);
          ctx.moveTo(0, -s * 0.85);
          ctx.lineTo(0, s * 0.85);
          ctx.stroke();
        } else {
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.65, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (elapsed < TOTAL_MS) {
        rafId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerId]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      aria-hidden="true"
    />
  );
}
