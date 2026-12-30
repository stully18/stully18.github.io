import { cn } from "@/lib/utils";
import { FadeIn } from "./fade-in";

interface SectionProps {
  id: string;
  title: string;
  intro?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function Section({ id, title, intro, className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-16 py-20 md:py-28", className)}>
      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        <FadeIn className="mb-10 md:mb-14">
          <h2 id={`${id}-title`} className="text-4xl font-semibold tracking-tight md:text-5xl">
            {title}
          </h2>
          {intro && <div className="mt-4 max-w-2xl text-lg text-muted">{intro}</div>}
        </FadeIn>
        {children}
      </div>
    </section>
  );
}
