"use client";

import { useRef, useState } from "react";
import { internshipCards, type InternshipCardId } from "@/lib/content";
import { CardFanCarousel, type FanCard } from "@/components/ui/card-fan-carousel";
import { cardImage } from "./card-face";
import { DetailDialog } from "./detail-dialog";

const fanCards: FanCard[] = internshipCards.map((card) => ({
  id: card.id,
  name: card.title,
  // Pictures of <CardFace>, made by `npm run cards`. The alt text names the button.
  content: (
    <picture>
      <source media="(max-height: 500px)" srcSet={cardImage(card.id, "short")} />
      <source media="(min-width: 768px)" srcSet={cardImage(card.id, "large")} />
      <img
        src={cardImage(card.id, "small")}
        alt={`${card.title}: ${card.stat} ${card.statLabel}`}
        draggable={false}
        fetchPriority="low"
        className="pointer-events-none block size-full"
      />
    </picture>
  ),
}));

export function InternshipFan() {
  const [openId, setOpenId] = useState<InternshipCardId | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <CardFanCarousel
        label="Internship work"
        cards={fanCards}
        onSelect={(id, element) => {
          opener.current = element;
          setOpenId(id as InternshipCardId);
        }}
      />
      <DetailDialog
        card={internshipCards.find((card) => card.id === openId) ?? null}
        onClose={() => {
          setOpenId(null);
          // Safari does not focus buttons on click, so restore focus explicitly.
          opener.current?.focus({ preventScroll: true });
        }}
      />
    </>
  );
}
