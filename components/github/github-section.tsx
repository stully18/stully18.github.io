import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button-link";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { site } from "@/lib/content";
import { getContributions, getProfile, getTopRepos, type Profile } from "@/lib/github";
import { ContributionHeatmap } from "./contribution-heatmap";
import { RepoCard } from "./repo-card";

const REPOSITORIES_URL = `${site.github}?tab=repositories`;

function ProfileSummary({ profile }: { profile: Profile }) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 items-center gap-4 md:gap-5">
        <Image
          src={profile.avatarUrl}
          alt={`${profile.name}'s GitHub avatar`}
          width={88}
          height={88}
          className="size-18 shrink-0 rounded-full border border-line md:size-22"
        />
        <div className="min-w-0">
          <h3 className="text-2xl font-semibold break-words">
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              {profile.name}
            </a>
          </h3>
          {profile.bio && <p className="mt-1 max-w-xl text-muted">{profile.bio}</p>}
        </div>
      </div>
      <dl className="flex shrink-0 flex-col-reverse">
        <dt className="text-sm text-muted">Public repos</dt>
        <dd className="font-display text-3xl font-semibold">{profile.publicRepos.toLocaleString("en-US")}</dd>
      </dl>
    </div>
  );
}

function Fallback({ message }: { message: string }) {
  return (
    <p className="rounded-xl border border-line bg-surface p-6 text-muted">
      {message}{" "}
      <a
        href={site.github}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent underline underline-offset-4 hover:text-accent-soft"
      >
        See my GitHub profile
      </a>
    </p>
  );
}

async function GitHubContent() {
  const [profile, repos, contributions] = await Promise.all([
    getProfile(),
    getTopRepos(),
    getContributions(),
  ]);

  return (
    <FadeIn className="space-y-10 md:space-y-12">
      {profile && <ProfileSummary profile={profile} />}
      {!profile && !repos && <Fallback message="GitHub data is unavailable right now." />}
      {contributions && <ContributionHeatmap {...contributions} />}
      {repos && repos.length > 0 && (
        <div>
          <h3 className="mb-5 text-2xl font-semibold">Repositories</h3>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((repo) => (
              <li key={repo.url} className="min-w-0">
                <RepoCard repo={repo} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {profile && !repos && <Fallback message="Repositories could not be loaded right now." />}
    </FadeIn>
  );
}

export function GitHubSection() {
  return (
    <Section id="github" title="GitHub">
      {/* No Suspense: the page is static, so the content belongs in the HTML itself. */}
      <GitHubContent />
      <ButtonLink href={REPOSITORIES_URL} variant="outline" className="mt-8">
        View all on GitHub
        <ArrowUpRight aria-hidden="true" className="size-4" />
      </ButtonLink>
    </Section>
  );
}
