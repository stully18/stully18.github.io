import { internship } from "@/lib/content";
import { Section } from "@/components/ui/section";
import { InternshipFan } from "./internship-fan";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <div className="mb-6 flex flex-col gap-1 border-l-2 border-accent pl-4 md:mb-10 md:flex-row md:items-end md:justify-between md:gap-6">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight">{internship.title}</h3>
          <p className="text-text/85">
            {internship.company}, {internship.location}
          </p>
        </div>
        <p className="text-muted">{internship.dates}</p>
      </div>
      <InternshipFan />
    </Section>
  );
}
