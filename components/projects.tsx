import { ArrowUpRight, FileText, Play } from "lucide-react";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { ButtonLink } from "@/components/ui/button-link";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { projects, type Project } from "@/lib/content";

const LINK_ICONS = { live: ArrowUpRight, code: GitHubIcon, demo: Play, paper: FileText };

function Links({ links }: { links: Project["links"] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link, index) => {
        const Icon = LINK_ICONS[link.kind];
        return (
          <ButtonLink key={link.href} href={link.href} variant={index === 0 ? "primary" : "outline"}>
            {link.label}
            <Icon aria-hidden="true" className="size-4" />
          </ButtonLink>
        );
      })}
    </div>
  );
}

function Tech({ items }: { items: string[] }) {
  return (
    <ul aria-label="Technologies" className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="rounded-md border border-line bg-bg/60 px-2.5 py-1 text-sm text-muted">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** The choice StackSmart helps weigh: two equal paths, with no figures and no winner. */
function TwoPaths() {
  return (
    <figure className="w-full rounded-2xl border border-line bg-bg/70 p-5 md:max-w-md lg:max-w-none">
      <svg
        viewBox="0 0 320 180"
        role="img"
        aria-label="One starting point forking into two equal paths: pay down debt, or invest"
        className="w-full"
      >
        <g fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-accent">
          <path d="M160 20 C 160 90, 80 90, 80 160" />
          <path d="M160 20 C 160 90, 240 90, 240 160" />
        </g>
        <circle cx="160" cy="20" r="7" className="fill-text" />
        <circle cx="80" cy="160" r="6" className="fill-accent" />
        <circle cx="240" cy="160" r="6" className="fill-accent" />
      </svg>
      <figcaption className="mt-2 grid grid-cols-2 text-center text-sm">
        <span>Pay down debt</span>
        <span>Invest</span>
      </figcaption>
    </figure>
  );
}

function Featured({ project }: { project: Project }) {
  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-surface bg-[radial-gradient(120%_80%_at_100%_0%,rgb(255_138_61/0.12),transparent_60%)] p-6 md:p-12">
      <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div>
          <h3 className="text-5xl font-semibold tracking-tight md:text-7xl">{project.name}</h3>
          <p className="mt-3 text-sm text-muted">{project.dates}</p>
          <p className="mt-6 text-lg leading-relaxed md:text-xl">{project.summary}</p>
          <div className="mt-8">
            <Links links={project.links} />
          </div>
        </div>
        <TwoPaths />
      </div>
      <ul className="mt-10 grid gap-x-12 gap-y-5 border-t border-line pt-8 text-muted md:grid-cols-2">
        {project.bullets.map((bullet) => (
          <li key={bullet} className="border-l-2 border-line pl-4 leading-relaxed">
            {bullet}
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <Tech items={project.tech} />
      </div>
    </article>
  );
}

/** The 73.5% runtime reduction, drawn to scale. */
function RuntimeBars() {
  return (
    <figure>
      <p className="font-display text-7xl font-semibold tracking-tight text-accent md:text-8xl">73.5%</p>
      <figcaption className="mt-1 text-muted">shorter runtime</figcaption>
      <div aria-hidden="true" className="mt-6 space-y-3 text-sm text-muted">
        <div>
          <span>Before</span>
          <div className="mt-1 h-3 rounded-full bg-line" />
        </div>
        <div>
          <span>After</span>
          <div className="mt-1 h-3 w-[26.5%] rounded-full bg-accent" />
        </div>
      </div>
    </figure>
  );
}

function Secondary({ project }: { project: Project }) {
  return (
    <article className="grid gap-10 border-b border-line px-1 py-12 md:grid-cols-[1.6fr_1fr] md:gap-16 md:px-12">
      <div>
        <h3 className="text-3xl font-semibold tracking-tight md:text-4xl">{project.name}</h3>
        <p className="mt-2 text-sm text-muted">{project.dates}</p>
        <p className="mt-5 text-lg">{project.summary}</p>
        {project.bullets.map((bullet) => (
          <p key={bullet} className="mt-3 leading-relaxed text-muted">
            {bullet}
          </p>
        ))}
        <div className="mt-6">
          <Tech items={project.tech} />
        </div>
        <div className="mt-6">
          <Links links={project.links} />
        </div>
      </div>
      <div className="self-center">
        <RuntimeBars />
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      {projects.map((project) => (
        <FadeIn key={project.name}>
          {project.featured ? <Featured project={project} /> : <Secondary project={project} />}
        </FadeIn>
      ))}
    </Section>
  );
}
