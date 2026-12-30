"use client";

import { useEffect, useRef } from "react";
import { animate, inView } from "motion/react";

interface FadeInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Simple reveal on scroll. The server HTML is fully visible, so content never depends on
 * JavaScript: only elements still below the viewport after mount are hidden, then revealed.
 */
export function FadeIn({ children, className, delay = 0 }: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    const clear = () => {
      element.style.opacity = "";
      element.style.transform = "";
      delete element.dataset.reveal;
    };
    let animation: ReturnType<typeof animate> | undefined;

    // Lets the print styles in globals.css show content that has not been revealed yet.
    element.dataset.reveal = "";
    element.style.opacity = "0";
    const stopWatching = inView(
      element,
      () => {
        stopWatching();
        animation = animate(
          element,
          { opacity: [0, 1], y: [20, 0] },
          { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] },
        );
        animation.then(clear);
      },
      { margin: "0px 0px -60px 0px" },
    );

    return () => {
      stopWatching();
      animation?.stop();
      clear();
    };
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
