import { FileText, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/brand-icons";
import { ButtonLink } from "@/components/ui/button-link";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { education, site } from "@/lib/content";

export function Contact() {
  return (
    <Section id="contact" title="Contact">
      <FadeIn className="grid gap-14 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0">
          <a
            href={`mailto:${site.email}`}
            className="font-display text-[clamp(1.75rem,8vw,4.5rem)] leading-tight font-semibold tracking-tight break-all underline decoration-accent decoration-2 underline-offset-8 transition-colors hover:text-accent"
          >
            {site.email}
          </a>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href={`mailto:${site.email}`}>
              <Mail aria-hidden="true" className="size-4" />
              Email me
            </ButtonLink>
            <ButtonLink href={site.linkedin} variant="outline">
              <LinkedInIcon className="size-4" />
              LinkedIn
            </ButtonLink>
            <ButtonLink href={site.github} variant="outline">
              <GitHubIcon className="size-4" />
              GitHub
            </ButtonLink>
            <ButtonLink href={site.resume} variant="outline">
              <FileText aria-hidden="true" className="size-4" />
              Resume
            </ButtonLink>
          </div>
        </div>
        <div className="border-t border-line pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <h3 className="text-2xl font-semibold">{education.school}</h3>
          <p className="mt-3 text-lg">{education.degree}</p>
          <p className="mt-1 text-muted">{education.concentration}</p>
          <p className="mt-4 text-sm text-muted">
            {education.location} · {education.dates}
          </p>
        </div>
      </FadeIn>
    </Section>
  );
}
