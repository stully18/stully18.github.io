"use client";

import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Displacement toward the pointer, eased so nodes bend rather than jump. */
  ox: number;
  oy: number;
  r: number;
}

const TEXT = "241, 237, 230";
const ACCENT = "255, 138, 61";

/** Drifting nodes joined by thin lines that gather toward the cursor or a touch. */
export function HeroBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let width = 0;
    let height = 0;
    let linkDistance = 140;
    let reach = 200;
    let nodes: Node[] = [];
    let frame = 0;
    let last = 0;
    let onScreen = true;
    const pointer = { x: 0, y: 0, active: false };

    const makeNode = (): Node => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 22,
      vy: (Math.random() - 0.5) * 22,
      ox: 0,
      oy: 0,
      r: 1.1 + Math.random() * 1.3,
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const points = nodes.map((n) => {
        const x = n.x + n.ox;
        const y = n.y + n.oy;
        const heat = pointer.active ? Math.max(0, 1 - Math.hypot(pointer.x - x, pointer.y - y) / reach) : 0;
        return { x, y, r: n.r, heat };
      });

      ctx.lineWidth = 1;
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > linkDistance) continue;
          const closeness = 1 - d / linkDistance;
          const heat = Math.max(a.heat, b.heat);
          ctx.strokeStyle =
            heat > 0.05
              ? `rgba(${ACCENT}, ${closeness * (0.2 + heat * 0.45)})`
              : `rgba(${TEXT}, ${closeness * 0.22})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const p of points) {
        ctx.fillStyle = p.heat > 0.05 ? `rgba(${ACCENT}, ${0.5 + p.heat * 0.5})` : `rgba(${TEXT}, 0.42)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + p.heat * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (dt: number) => {
      const ease = 1 - Math.exp(-dt * 4);
      for (const n of nodes) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < 0 || n.x > width) {
          n.vx *= -1;
          n.x = Math.min(width, Math.max(0, n.x));
        }
        if (n.y < 0 || n.y > height) {
          n.vy *= -1;
          n.y = Math.min(height, Math.max(0, n.y));
        }
        let tx = 0;
        let ty = 0;
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < reach) {
            const pull = (1 - d / reach) * 0.55;
            tx = dx * pull;
            ty = dy * pull;
          }
        }
        n.ox += (tx - n.ox) * ease;
        n.oy += (ty - n.oy) * ease;
      }
    };

    const tick = (now: number) => {
      step(Math.min((now - last) / 1000, 0.05));
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const sync = () => {
      if (reduced || !onScreen || document.hidden) {
        stop();
        if (reduced) {
          pointer.active = false;
          for (const n of nodes) n.ox = n.oy = 0;
          draw();
        }
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const sx = width ? w / width : 1;
      const sy = height ? h / height : 1;
      width = w;
      height = h;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const phone = w < 640;
      linkDistance = phone ? 105 : 145;
      reach = phone ? 140 : 220;
      const count = phone
        ? Math.min(42, Math.round((w * h) / 8500))
        : Math.min(115, Math.round((w * h) / 10000));
      for (const n of nodes) {
        n.x *= sx;
        n.y *= sy;
      }
      nodes.length = Math.min(nodes.length, count);
      while (nodes.length < count) nodes.push(makeNode());
      draw();
    };

    const setPointer = (clientX: number, clientY: number) => {
      if (reduced || !onScreen) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= 0 && pointer.y <= rect.height;
    };
    const release = () => {
      pointer.active = false;
    };
    // Touch events keep firing while the page scrolls; pointer events would be cancelled.
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") setPointer(e.clientX, e.clientY);
    };
    const onTouch = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) setPointer(touch.clientX, touch.clientY);
    };
    const onMotionChange = () => {
      reduced = motionQuery.matches;
      sync();
    };

    const passive = { passive: true } as const;
    window.addEventListener("pointermove", onPointerMove, passive);
    window.addEventListener("touchstart", onTouch, passive);
    window.addEventListener("touchmove", onTouch, passive);
    window.addEventListener("touchend", release, passive);
    window.addEventListener("touchcancel", release, passive);
    document.documentElement.addEventListener("pointerleave", release);
    document.addEventListener("visibilitychange", sync);
    motionQuery.addEventListener("change", onMotionChange);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    intersectionObserver.observe(canvas);

    resize();
    sync();

    return () => {
      stop();
      nodes = [];
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", release);
      window.removeEventListener("touchcancel", release);
      document.documentElement.removeEventListener("pointerleave", release);
      document.removeEventListener("visibilitychange", sync);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
  );
}
