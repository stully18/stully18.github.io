import { GitFork, Star } from "lucide-react";
import type { Repo } from "@/lib/github";
import { RelativeTime } from "./relative-time";

const LANGUAGE_COLORS: Record<string, string> = {
  C: "#555555",
  "C#": "#178600",
  "C++": "#f34b7d",
  CSS: "#663399",
  Dockerfile: "#384d54",
  Go: "#00ADD8",
  HTML: "#e34c26",
  Java: "#b07219",
  JavaScript: "#f1e05a",
  "Jupyter Notebook": "#DA5B0B",
  Python: "#3572A5",
  Rust: "#dea584",
  Shell: "#89e051",
  TypeScript: "#3178c6",
};

export function RepoCard({ repo }: { repo: Repo }) {
  return (
    <article className="relative flex h-full min-w-0 flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-accent/60 hover:bg-surface-2">
      <h4 className="font-display text-xl font-semibold break-words">
        {/* The pseudo-element makes the whole card the link target. */}
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="after:absolute after:inset-0 after:rounded-xl"
        >
          {repo.name}
        </a>
      </h4>
      {repo.description && (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{repo.description}</p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-sm text-muted">
        {repo.language && (
          <span className="flex items-center gap-1.5 text-text">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ backgroundColor: LANGUAGE_COLORS[repo.language] ?? "#8b949e" }}
            />
            {repo.language}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Star aria-hidden="true" className="size-3.5" />
          {repo.stars}
          <span className="sr-only">{repo.stars === 1 ? "star" : "stars"}</span>
        </span>
        <span className="flex items-center gap-1">
          <GitFork aria-hidden="true" className="size-3.5" />
          {repo.forks}
          <span className="sr-only">{repo.forks === 1 ? "fork" : "forks"}</span>
        </span>
        <span className="basis-full">
          Updated <RelativeTime iso={repo.pushedAt} className="relative z-10" />
        </span>
      </div>
    </article>
  );
}
