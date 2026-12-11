import { useEffect, useRef, useState, useCallback } from "react";

const CYC = 4.7;
const T = CYC / 2; // 2.35 s per burst cycle
const SCALE = 0.34; // Scales the s=46 reference heart cleanly inside the 20x20 interactive area
const CANVAS_W = 190;
const CANVAS_H = 96;

// Portfolio-matched palette (Solar Amber, Electric Cobalt, Aura Cyan, Luminous Gold)
const PALETTE = {
  outline: "rgba(228, 230, 234, 0.82)",
  outlineHover: "#ffffff",
  coral: "#FF7523",
  yel: "#FBBF24",
  mint: "#38BDF8",
  blue: "#2F5BF9",
};

function mod(a: number, b: number): number {
  return ((a % b) + b) % b;
}

function P(t: number, a: number, b: number): number {
  return Math.max(0, Math.min(1, (t - a) / (b - a)));
}

function eIOs(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function eOut5(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

function spring(t: number, w: number, d: number): number {
  return 1 - Math.exp(-d * t) * Math.cos(w * t);
}

function heartPath(k: CanvasRenderingContext2D, s: number) {
  k.beginPath();
  k.moveTo(0, -0.22 * s);
  k.bezierCurveTo(0.08 * s, -0.46 * s, 0.52 * s, -0.46 * s, 0.52 * s, -0.1 * s);
  k.bezierCurveTo(0.52 * s, 0.16 * s, 0.18 * s, 0.34 * s, 0, 0.48 * s);
  k.bezierCurveTo(-0.18 * s, 0.34 * s, -0.52 * s, 0.16 * s, -0.52 * s, -0.1 * s);
  k.bezierCurveTo(-0.52 * s, -0.46 * s, -0.08 * s, -0.46 * s, 0, -0.22 * s);
  k.closePath();
}

function drawBurstFrame(
  k: CanvasRenderingContext2D,
  u: number,
  hovered: boolean
) {
  k.clearRect(0, 0, CANVAS_W, CANVAS_H);
  k.save();
  k.translate(CANVAS_W / 2, CANVAS_H / 2);
  k.scale(SCALE, SCALE);

  const lu = mod(u, T);
  const X = 0;
  const Y = 2;
  const t0 = 0.5;
  const tt = lu - t0;
  const ant = eIOs(P(lu, 0.3, t0));
  const off = P(lu, 1.92, 2.2);
  const sc = tt < 0 ? 1 - 0.3 * ant : 0.7 + 0.3 * spring(tt, 16, 6.5);

  if (tt > 0 && tt < 0.75) {
    const q = eOut5(tt / 0.6 > 1 ? 1 : tt / 0.6);
    const fade = 1 - P(tt, 0.3, 0.72);

    // Ring
    k.strokeStyle = PALETTE.yel;
    k.lineWidth = Math.max(0.1, 16 * (1 - q));
    k.beginPath();
    k.arc(X, Y, 44 + 46 * q, 0, 7);
    if (q < 0.98) k.stroke();

    // Radial lines & elliptical dots
    k.lineCap = "round";
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r1 = 64 + 66 * q;
      const len = 36 * (1 - P(tt, 0.22, 0.7));
      if (len > 0.5) {
        k.strokeStyle = i % 2 ? PALETTE.mint : PALETTE.yel;
        k.lineWidth = 9;
        k.beginPath();
        k.moveTo(X + Math.cos(a) * (r1 - len), Y + Math.sin(a) * (r1 - len) * 0.82);
        k.lineTo(X + Math.cos(a) * r1, Y + Math.sin(a) * r1 * 0.82);
        k.stroke();
      }

      const a2 = a + Math.PI / 10;
      const r2 = 58 + 92 * q;
      k.fillStyle = i % 2 ? PALETTE.coral : PALETTE.blue;
      k.globalAlpha = fade;
      k.beginPath();
      k.arc(
        X + Math.cos(a2) * r2 * 1.45,
        Y + Math.sin(a2) * r2 * 0.78,
        8 * (1 - q * 0.4),
        0,
        7
      );
      k.fill();
      k.globalAlpha = 1;
    }
  }

  // Heart (offset -4 in 46-scale space centers the asymmetric top-lobes/bottom-tip bounding box on Y=0)
  k.save();
  k.translate(X, Y - 4);
  k.scale(sc, sc);
  heartPath(k, 46);
  k.lineJoin = "round";
  k.lineWidth = 1.5 / SCALE;
  k.strokeStyle = hovered ? PALETTE.outlineHover : PALETTE.outline;
  k.stroke();

  const fa = tt < 0 ? 0 : 1 - off;
  if (fa > 0) {
    k.globalAlpha = fa;
    k.fillStyle = PALETTE.coral;
    k.strokeStyle = PALETTE.coral;
    k.fill();
    k.stroke();
    k.globalAlpha = 1;
  }
  k.restore();

  k.restore();
}

export function FooterBurstHeart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  const hoveredRef = useRef(false);
  const [isBursting, setIsBursting] = useState(false);

  const renderAt = useCallback((u: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = CANVAS_W * dpr;
    const targetH = CANVAS_H * dpr;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBurstFrame(ctx, u, hoveredRef.current);
  }, []);

  useEffect(() => {
    renderAt(0);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [renderAt]);

  const handleClick = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      renderAt(0.55);
      setIsBursting(true);
      window.setTimeout(() => {
        renderAt(0);
        setIsBursting(false);
      }, 900);
      return;
    }

    isAnimatingRef.current = true;
    setIsBursting(true);
    const startOffset = 0.3; // Start directly at anticipation phase on click
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const u = startOffset + elapsed;

      if (u >= T) {
        isAnimatingRef.current = false;
        setIsBursting(false);
        renderAt(0);
        rafRef.current = null;
        return;
      }

      renderAt(u);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={() => {
        hoveredRef.current = true;
        if (!isAnimatingRef.current) renderAt(0);
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        if (!isAnimatingRef.current) renderAt(0);
      }}
      aria-label="Send a like"
      aria-pressed={isBursting}
      className="relative w-5 h-5 inline-flex items-center justify-center rounded-full cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 transition-transform duration-150 hover:scale-105"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ width: `${CANVAS_W}px`, height: `${CANVAS_H}px` }}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      />
    </button>
  );
}

export default FooterBurstHeart;
