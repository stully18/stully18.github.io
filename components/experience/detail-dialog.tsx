"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { InternshipCard } from "@/lib/content";
import { Illustration } from "./illustrations";

interface DetailDialogProps {
  card: InternshipCard | null;
  onClose: () => void;
}

export function DetailDialog({ card, onClose }: DetailDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!card || !dialog) return;
    if (!dialog.open) dialog.showModal();

    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    root.style.overflow = "hidden";
    root.style.scrollbarGutter = "stable";
    return () => {
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
    };
  }, [card]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="experience-dialog-title"
      onClose={onClose}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // The content covers the whole box, so a click on the dialog itself is the backdrop.
        if (pressedBackdrop.current && e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-0 text-text backdrop:bg-black/80"
    >
      {card && (
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h3 id="experience-dialog-title" className="pt-1.5 text-2xl font-semibold leading-tight sm:text-3xl">
              {card.title}
            </h3>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close details"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line text-muted hover:border-accent hover:text-accent"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <Illustration id={card.id} className="mx-auto mt-5 w-full max-w-72 rounded-xl bg-bg p-3" />
          <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-5xl font-bold tracking-tight text-accent">{card.stat}</span>
            <span className="text-muted">{card.statLabel}</span>
          </p>
          <p className="mt-4 leading-relaxed">{card.detail}</p>
          <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
            {card.tech.map((item) => (
              <li key={item} className="rounded-md border border-line bg-surface-2 px-2.5 py-1 text-sm text-muted">
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </dialog>
  );
}
