import { notFound } from "next/navigation";
import { CARD_VARIANTS, CardFace, type CardVariant } from "@/components/experience/card-face";
import { internshipCards } from "@/lib/content";

/** Development only: the page `npm run cards` photographs. Production returns a 404. */
export default function CardArt() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="flex flex-wrap gap-8 p-8">
      {(Object.keys(CARD_VARIANTS) as CardVariant[]).flatMap((variant) =>
        internshipCards.map((card) => <CardFace key={`${card.id}-${variant}`} card={card} variant={variant} />),
      )}
    </main>
  );
}
