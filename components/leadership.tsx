import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { leadership } from "@/lib/content";

export function Leadership() {
  return (
    <Section id="leadership" title="Leadership" className="bg-surface">
      <div className="grid gap-12 md:grid-cols-2 md:gap-16">
        {leadership.map((role, index) => (
          <FadeIn key={role.org} delay={index * 0.1}>
            <article className="border-t-2 border-accent/70 pt-6">
              <h3 className="text-2xl font-semibold md:text-3xl">{role.title}</h3>
              <p className="mt-2">{role.org}</p>
              <p className="mt-1 text-sm text-muted">{role.dates}</p>
              <p className="mt-5 text-lg leading-relaxed text-muted">{role.detail}</p>
            </article>
          </FadeIn>
        ))}
      </div>
    </Section>
  );
}
