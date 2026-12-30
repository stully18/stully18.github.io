"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FanCard {
  id: string;
  /** Short name used by the dots and the screen reader announcement. */
  name: string;
  /**
   * Phrasing content only: it is rendered inside a button, and its text is the button's
   * accessible name. The card paints nothing itself. Prefer a single finished picture: Firefox
   * drops frames when it has to redraw text, SVG, shadows or rounded clips on tilted cards.
   */
  content: React.ReactNode;
}

interface CardFanCarouselProps {
  cards: FanCard[];
  /** Called when the visitor opens a card. `element` can be re-focused afterwards. */
  onSelect?: (id: string, element: HTMLButtonElement) => void;
  label: string;
  cardClassName?: string;
}

const MAX_VISIBLE = 7;
const HALF = 3;

const FAN_POSITIONS = [
  { rot: -21, scale: 0.7756, x: -30, y: 7.3, zIndex: 1 },
  { rot: -14, scale: 0.8498, x: -22, y: 4.0, zIndex: 2 },
  { rot: -7, scale: 0.9346, x: -11, y: 1.3, zIndex: 3 },
  { rot: 0, scale: 1.0, x: 0, y: 0.0, zIndex: 10 },
  { rot: 7, scale: 0.9346, x: 11, y: 1.3, zIndex: 3 },
  { rot: 14, scale: 0.8498, x: 22, y: 4.0, zIndex: 2 },
  { rot: 21, scale: 0.7756, x: 30, y: 7.3, zIndex: 1 },
];

function getResponsiveMultiplier(width: number) {
  if (width < 480) return 0.28;
  if (width < 640) return 0.38;
  if (width < 768) return 0.5;
  if (width < 1024) return 0.75;
  return 1.0;
}

/** Scales y offsets down when the viewport is too short for the ideal layout height. */
function getHeightMultiplier(width: number) {
  let idealPx: number;
  if (width < 480) idealPx = 22 * 16;
  else if (width < 640) idealPx = 26 * 16;
  else if (width < 768) idealPx = 28 * 16;
  else if (width < 1024) idealPx = 34 * 16;
  else idealPx = 38 * 16;
  return Math.min(1, (window.innerHeight * 0.7) / idealPx);
}

function getSlotConfig(slotCount: number, slot: number) {
  if (slotCount >= MAX_VISIBLE) return FAN_POSITIONS[slot];
  const center = slotCount >> 1;
  const distance = slotCount > 1 ? (slot - center) / center : 0;
  const abs = Math.abs(distance);
  return {
    rot: distance * 21,
    scale: 1.0 - 0.2244 * abs * abs,
    x: distance * 30,
    y: abs * abs * 7.3,
    zIndex: 10 - Math.abs(slot - center),
  };
}

/** Position of a card in the fan, or -1 when it is outside the visible window. */
function getSlot(index: number, center: number, total: number) {
  const slotCount = Math.min(total, MAX_VISIBLE);
  const middle = total >= MAX_VISIBLE ? HALF : slotCount >> 1;
  const slot = (((index - center + middle) % total) + total) % total;
  return slot < slotCount ? slot : -1;
}

interface Metrics {
  rem: number;
  stageW: number;
  cardW: number;
  cardH: number;
  xMult: number;
  yMult: number;
  lift: number;
}

/** Reads layout, so call it only when a size changes, never per hover. */
function measure(stage: HTMLElement, card: HTMLElement): Metrics {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const stageW = stage.clientWidth;
  const cardW = card.offsetWidth;
  const cardH = card.offsetHeight;

  // Fit the outermost (rotated, scaled) card inside the stage.
  const edge = FAN_POSITIONS[FAN_POSITIONS.length - 1];
  const angle = (edge.rot * Math.PI) / 180;
  const edgeW = edge.scale * (cardW * Math.cos(angle) + cardH * Math.sin(angle));
  const edgeH = edge.scale * (cardW * Math.sin(angle) + cardH * Math.cos(angle));
  const fit = Math.max(0, stageW / 2 - edgeW / 2 - 4) / (edge.x * rem);
  const xMult = Math.min(getResponsiveMultiplier(window.innerWidth), fit);
  const short = window.matchMedia(SHORT_VIEWPORT).matches;
  const yMult = Math.min(getHeightMultiplier(window.innerWidth), Math.max(0.35, xMult), short ? 0.3 : 1);
  // Shift the whole fan up so its drooping edges stay centred in the stage.
  const lift = Math.max(0, edge.y * yMult * rem + edgeH / 2 - cardH / 2) / 2;

  return { rem, stageW, cardW, cardH, xMult, yMult, lift };
}

function samePositions(a: Metrics, b: Metrics) {
  return (
    a.rem === b.rem &&
    Math.abs(a.xMult - b.xMult) * 30 * a.rem < 0.5 &&
    Math.abs(a.yMult - b.yMult) * 7.3 * a.rem < 0.5 &&
    Math.abs(a.lift - b.lift) < 0.5
  );
}

/** Must match the max-height variants in the class names below. */
const SHORT_VIEWPORT = "(max-height: 500px)";
/** Hover is ignored for this long after the entrance starts. */
const ENTRANCE_LOCK_MS = 350;

/** A card's shape when nothing is hovered, relative to the centre of the stage. */
interface Shape {
  x: number;
  y: number;
  halfW: number;
  halfH: number;
  /** Radians. */
  angle: number;
  zIndex: number;
}

/** The topmost resting card under a point, or null. */
function shapeAt(shapes: (Shape | null)[], x: number, y: number) {
  let found: number | null = null;
  let top = -1;
  shapes.forEach((shape, index) => {
    // ">=" because a later sibling paints over an earlier one with the same z-index.
    if (!shape || shape.zIndex < top) return;
    const dx = x - shape.x;
    const dy = y - shape.y;
    const cos = Math.cos(shape.angle);
    const sin = Math.sin(shape.angle);
    if (Math.abs(dx * cos + dy * sin) > shape.halfW || Math.abs(dy * cos - dx * sin) > shape.halfH) return;
    found = index;
    top = shape.zIndex;
  });
  return found;
}

type Mode = "deck" | "enter" | "move" | "hover" | "instant";

const ARROW_CLASSES =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent active:bg-surface-2";

export function CardFanCarousel({ cards, onSelect, label, cardClassName }: CardFanCarouselProps) {
  const total = cards.length;
  const [center, setCenter] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const centerRef = useRef(0);
  const hoveredRef = useRef<number | null>(null);
  const enteredRef = useRef(false);
  const enterDoneAt = useRef(0);
  const slotsRef = useRef<number[]>([]);
  const shapesRef = useRef<(Shape | null)[]>([]);
  const rectRef = useRef<DOMRect | null>(null);
  /** Last mouse position while it is over the stage. */
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const pointerType = useRef("mouse");
  const swipeStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const metricsRef = useRef<Metrics | null>(null);
  const settleTimer = useRef<number | undefined>(undefined);

  // Every call overwrites the previous tweens, so there is no "animating" lock to get stuck.
  const layout = useCallback(
    (mode: Mode) => {
      const stage = stageRef.current;
      const first = cardRefs.current[0];
      if (!stage || !first) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { rem, cardW, cardH, xMult, yMult, lift } = (metricsRef.current ??= measure(stage, first));
      const slotCount = Math.min(total, MAX_VISIBLE);
      const middle = total >= MAX_VISIBLE ? HALF : slotCount >> 1;

      const hoveredIndex = hoveredRef.current;
      const hovered = hoveredIndex === null ? -1 : getSlot(hoveredIndex, centerRef.current, total);

      cardRefs.current.slice(0, total).forEach((card, index) => {
        if (!card) return;
        const slot = getSlot(index, centerRef.current, total);
        const previous = slotsRef.current[index] ?? slot;
        slotsRef.current[index] = slot;

        if (slot < 0) {
          shapesRef.current[index] = null;
          gsap.to(card, { autoAlpha: 0, scale: 0.5, zIndex: 0, duration: reduced ? 0 : 0.3, overwrite: true });
          return;
        }

        const base = getSlotConfig(slotCount, slot);
        shapesRef.current[index] = {
          x: base.x * xMult * rem,
          y: base.y * yMult * rem - lift,
          halfW: (cardW * base.scale) / 2,
          halfH: (cardH * base.scale) / 2,
          angle: (base.rot * Math.PI) / 180,
          zIndex: base.zIndex,
        };
        let x = base.x * xMult;
        let y = base.y * yMult;
        let rotation = base.rot;
        let scale = base.scale;
        let zIndex = base.zIndex;

        if (hovered >= 0) {
          const distance = Math.abs(slot - hovered);
          if (slot === hovered) {
            y -= 2.5 * yMult;
            scale *= 1.08;
            zIndex = 20;
          } else {
            const normalized = middle > 0 ? (slot - middle) / middle : 0;
            const push = 8 * (1 - Math.abs(normalized)) * (1 + 0.2 * Math.max(0, 3 - distance));
            const side = slot < hovered ? -1 : 1;
            x += side * push * xMult;
            rotation += (side * 3) / (distance + 1);
            if (slot === slotCount - 1 && hovered < middle) y -= yMult;
            if (slot === 0 && hovered > middle) y -= yMult;
          }
        }

        const target = { x: x * rem, y: y * rem - lift, rotation, scale, autoAlpha: 1 };
        gsap.set(card, { zIndex });

        if (mode === "deck" && !reduced) {
          // Resting pile shown until the carousel scrolls into view. Stays visible.
          gsap.set(card, { x: 0, y: rem * 1.5, rotation: (slot - middle) * 1.5, scale: 0.85, autoAlpha: 1 });
        } else if (reduced || mode === "instant" || mode === "deck") {
          gsap.killTweensOf(card);
          gsap.set(card, target);
        } else if (mode === "enter") {
          gsap.to(card, { ...target, duration: 0.7, ease: "back.out(1.15)", delay: slot * 0.025, overwrite: true });
        } else if (mode === "hover") {
          gsap.to(card, { ...target, duration: 0.22, ease: "power3.out", overwrite: true });
        } else {
          // A card wrapping from one end of the fan to the other re-enters from outside.
          // No fade: partial opacity costs a compositing layer.
          if (Math.abs(slot - previous) > slotCount / 2) {
            const side = slot > middle ? 1 : -1;
            gsap.set(card, { x: target.x + side * 4 * rem, y: target.y + 2 * rem, scale: 0.6 });
          }
          gsap.to(card, { ...target, duration: 0.3, ease: "power3.out", overwrite: true });
        }
      });
    },
    [total],
  );

  /** Which card's resting shape is under this viewport point. Reads layout only after a scroll or resize. */
  const cardAt = useCallback((clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return null;
    const rect = (rectRef.current ??= stage.getBoundingClientRect());
    return shapeAt(shapesRef.current, clientX - rect.left - rect.width / 2, clientY - rect.top - rect.height / 2);
  }, []);

  const isLocked = useCallback(() => !enteredRef.current || performance.now() < enterDoneAt.current, []);

  const hover = useCallback(
    (index: number | null) => {
      if (hoveredRef.current === index) return;
      hoveredRef.current = index;
      // The highlighted card may have risen away from the pointer, leaving bare stage under it.
      if (stageRef.current) stageRef.current.style.cursor = index === null ? "" : "pointer";
      layout("hover");
    },
    [layout],
  );

  // Ignored while the entrance is mostly still playing, so a resting cursor cannot cut it short.
  const hoverAtMouse = useCallback(() => {
    const mouse = mouseRef.current;
    if (mouse && !isLocked()) hover(cardAt(mouse.x, mouse.y));
  }, [cardAt, hover, isLocked]);

  const enter = useCallback(() => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    enterDoneAt.current = performance.now() + ENTRANCE_LOCK_MS;
    layout("enter");
    // A cursor already resting on a card gets its hover as soon as the lock ends.
    settleTimer.current = window.setTimeout(() => {
      enterDoneAt.current = 0;
      hoverAtMouse();
    }, ENTRANCE_LOCK_MS);
  }, [layout, hoverAtMouse]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const elements = cardRefs.current;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    layout("deck");

    let intersection: IntersectionObserver | undefined;
    if (motionQuery.matches || !("IntersectionObserver" in window)) {
      enteredRef.current = true;
      layout("instant");
    } else {
      intersection = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          enter();
          intersection?.disconnect();
        },
        { threshold: 0.35 },
      );
      intersection.observe(stage);
    }

    // The stage moves under a still mouse when the page scrolls.
    const onScroll = () => {
      rectRef.current = null;
      hoverAtMouse();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      rectRef.current = null;
      const first = elements[0];
      if (!first) return;
      const previous = metricsRef.current;
      const next = measure(stage, first);
      if (previous) {
        if (samePositions(previous, next)) return;
        // A phone toolbar showing or hiding changes only the height: leave the fan alone.
        const sameBox =
          previous.stageW === next.stageW && previous.cardW === next.cardW && previous.cardH === next.cardH;
        if (sameBox && window.matchMedia("(pointer: coarse)").matches) return;
      }
      metricsRef.current = next;
      if (!enteredRef.current) layout("deck");
      else layout(elements.some((card) => card && gsap.isTweening(card)) ? "move" : "instant");
    };
    const resize = new ResizeObserver(onResize);
    resize.observe(stage);
    window.addEventListener("resize", onResize);

    const onMotionChange = () => {
      enteredRef.current = true;
      layout("instant");
    };
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      intersection?.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      motionQuery.removeEventListener("change", onMotionChange);
      window.clearTimeout(settleTimer.current);
      metricsRef.current = null;
      gsap.killTweensOf(elements.filter(Boolean));
      enteredRef.current = false;
    };
  }, [layout, enter, hoverAtMouse]);

  useEffect(() => {
    if (centerRef.current === center) return;
    centerRef.current = center;
    hoveredRef.current = null;
    if (stageRef.current) stageRef.current.style.cursor = "";
    enteredRef.current = true;
    layout("move");
  }, [center, layout]);

  const show = (index: number) => setCenter(((index % total) + total) % total);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>, index: number) => {
    const fromKeyboard = event.detail === 0;
    if (!fromKeyboard && pointerType.current !== "mouse" && index !== center) {
      show(index);
      return;
    }
    show(index);
    onSelect?.(cards[index].id, event.currentTarget);
  };

  // A mouse click opens the highlighted card, whatever element is physically on top.
  const handleStageClick = (event: React.MouseEvent) => {
    if (event.detail === 0) return;
    if (swiped.current) {
      swiped.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (pointerType.current !== "mouse" || isLocked()) return;
    const index = hoveredRef.current ?? cardAt(event.clientX, event.clientY);
    const element = index === null ? null : cardRefs.current[index];
    // Nothing highlighted and no resting card here: let the clicked element handle it.
    if (index === null || !element) return;
    event.stopPropagation();
    show(index);
    onSelect?.(cards[index].id, element);
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next: number;
    if (event.key === "ArrowRight") next = index + 1;
    else if (event.key === "ArrowLeft") next = index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = total - 1;
    else return;
    event.preventDefault();
    next = ((next % total) + total) % total;
    show(next);
    // A card outside the window is hidden until the next layout, so focus after it.
    requestAnimationFrame(() => cardRefs.current[next]?.focus({ preventScroll: true }));
  };

  if (!total) return null;

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className="relative">
      <div
        ref={stageRef}
        className="relative isolate -mx-5 h-[22rem] touch-pan-y touch-pinch-zoom select-none overflow-x-clip min-[480px]:h-[26rem] sm:h-[28rem] md:mx-0 md:h-[34rem] lg:h-[38rem] [@media(max-height:500px)]:h-[17rem]"
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          rectRef.current = null;
          mouseRef.current = { x: e.clientX, y: e.clientY };
          hoverAtMouse();
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          mouseRef.current = { x: e.clientX, y: e.clientY };
          hoverAtMouse();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          mouseRef.current = null;
          hover(null);
        }}
        onPointerDown={(e) => {
          swiped.current = false;
          pointerType.current = e.pointerType;
          swipeStart.current =
            e.pointerType !== "mouse" && e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
        }}
        onPointerUp={(e) => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;
          if (Math.hypot(dx, dy) > 10) swiped.current = true;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) show(center + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
        onClickCapture={handleStageClick}
      >
        {cards.map((card, index) => (
          <button
            key={card.id}
            ref={(element) => {
              cardRefs.current[index] = element;
            }}
            type="button"
            // Side cards only come forward on touch, so only the front card announces a dialog.
            aria-haspopup={onSelect && index === center ? "dialog" : undefined}
            aria-current={index === center ? "true" : undefined}
            // Initial stacking only; GSAP owns it after mount, so this value never changes.
            style={{ zIndex: getSlot(index, 0, total) < 0 ? 0 : getSlotConfig(Math.min(total, MAX_VISIBLE), getSlot(index, 0, total)).zIndex }}
            className={cn(
              "absolute inset-0 m-auto block h-[19rem] w-[13rem] cursor-pointer rounded-2xl text-left min-[480px]:h-[21rem] min-[480px]:w-[14.5rem] sm:h-[22.5rem] sm:w-[15.5rem] md:h-[24rem] md:w-[17rem] lg:h-[25.5rem] lg:w-[18rem] [@media(max-height:500px)]:h-[15rem] [@media(max-height:500px)]:w-[13rem]",
              cardClassName,
            )}
            onFocus={(e) => {
              enter();
              if (e.currentTarget.matches(":focus-visible")) show(index);
            }}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onClick={(e) => handleClick(e, index)}
          >
            {card.content}
            {index === center && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl border border-accent/70" />
            )}
          </button>
        ))}
      </div>

      {total > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 md:mt-6 [@media(max-height:500px)]:mt-1">
          <button type="button" className={ARROW_CLASSES} onClick={() => show(center - 1)} aria-label="Previous card">
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <div className="flex items-center">
            {cards.map((card, index) => (
              <button
                key={card.id}
                type="button"
                className="group flex h-11 w-6 cursor-pointer items-center justify-center"
                onClick={() => show(index)}
                aria-label={`Show ${card.name}`}
                aria-current={index === center ? "true" : undefined}
              >
                <span
                  className={cn(
                    "size-2 rounded-full transition-all duration-300",
                    index === center ? "scale-125 bg-accent" : "bg-muted/60 group-hover:bg-muted",
                  )}
                />
              </button>
            ))}
          </div>
          <button type="button" className={ARROW_CLASSES} onClick={() => show(center + 1)} aria-label="Next card">
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {`${cards[center]?.name}, card ${center + 1} of ${total}`}
      </p>
    </div>
  );
}
