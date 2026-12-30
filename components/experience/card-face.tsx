import type { InternshipCard } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Illustration } from "./illustrations";

/**
 * The source design of the fan cards. It is not shown on the site: `npm run cards` turns it into
 * the pictures in public/cards, because Firefox cannot redraw seven tilted cards at 60fps but
 * moves finished pictures easily. Sizes share an aspect ratio with the carousel's card sizes.
 */
export const CARD_VARIANTS = {
  small: { size: "h-[22.5rem] w-[15.5rem]", art: "p-3", panel: "p-4", title: "min-h-[2.5em] text-lg", stat: "mt-2 text-[2.6rem]", label: "mt-1.5 min-h-[2.6em] text-base" },
  large: { size: "h-[25.5rem] w-[18rem]", art: "p-3", panel: "p-4", title: "min-h-[2.5em] text-lg", stat: "mt-2 text-5xl", label: "mt-1.5 min-h-[2.6em] text-sm" },
  short: { size: "h-[15rem] w-[13rem]", art: "p-2", panel: "p-3", title: "text-sm", stat: "mt-1 text-3xl", label: "mt-1 text-[13px]" },
} as const;

export type CardVariant = keyof typeof CARD_VARIANTS;

export const cardImage = (id: string, variant: CardVariant) => `/cards/${id}-${variant}.webp`;

export function CardFace({ card, variant }: { card: InternshipCard; variant: CardVariant }) {
  const v = CARD_VARIANTS[variant];
  return (
    <div
      data-card={`${card.id}-${variant}`}
      className={cn("flex flex-col overflow-hidden rounded-2xl border border-[#494c51] bg-surface", v.size)}
    >
      <div className={cn("flex min-h-0 flex-1 items-center justify-center border-b border-line bg-bg", v.art)}>
        <Illustration id={card.id} className="h-full w-full" />
      </div>
      <div className={cn("bg-linear-to-b from-surface-2 to-surface", v.panel)}>
        <p className={cn("font-display font-semibold leading-tight", v.title)}>{card.title}</p>
        <p className={cn("font-display font-bold leading-none tracking-tight text-accent", v.stat)}>{card.stat}</p>
        <p className={cn("leading-snug text-muted", v.label)}>{card.statLabel}</p>
      </div>
    </div>
  );
}
