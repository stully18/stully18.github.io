import { ArrowDown, FileText } from "lucide-react";
import { site } from "@/lib/content";
import { HeroBackground } from "./hero-background";
import { ButtonLink } from "./ui/button-link";

/** Server-rendered so the text paints without waiting on JavaScript. */
export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="home-title"
      className="relative isolate flex min-h-[92svh] items-center overflow-hidden pt-16"
    >
      <HeroBackground />
      {/* Scrim that keeps the copy readable over the canvas. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_60%_at_20%_52%,color-mix(in_srgb,var(--color-bg)_78%,transparent),transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-t from-bg to-transparent"
      />
      <div className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8">
        <h1
          id="home-title"
          className="max-w-4xl text-[clamp(4rem,15vw,10rem)] font-bold leading-[0.9] tracking-[-0.035em]"
        >
          {site.name}
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-text/85 md:text-xl">{site.pitch}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ButtonLink href="#experience">
            View my work
            <ArrowDown aria-hidden="true" className="size-4" />
          </ButtonLink>
          <ButtonLink href={site.resume} variant="outline">
            <FileText aria-hidden="true" className="size-4" />
            Resume
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
