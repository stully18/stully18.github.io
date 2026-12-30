import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { skillGroups } from "@/lib/content";

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <FadeIn>
        <dl className="border-t border-line">
          {skillGroups.map((group) => (
            <div key={group.name} className="grid gap-3 border-b border-line py-6 md:grid-cols-[16rem_1fr] md:gap-8">
              <dt className="font-display text-xl font-semibold">{group.name}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </FadeIn>
    </Section>
  );
}
