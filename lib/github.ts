import "server-only";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

export const GITHUB_USERNAME = "stully18";

const API = "https://api.github.com";
const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 8000;
const REPO_COUNT = 6;

export interface Profile {
  name: string;
  avatarUrl: string;
  bio: string;
  publicRepos: number;
}

export interface Repo {
  name: string;
  url: string;
  description: string;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
}

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const;

export type Level = (typeof LEVELS)[keyof typeof LEVELS];

export interface ContributionDay {
  date: string;
  count: number;
  level: Level;
}

export interface Contributions {
  total: number;
  weeks: ContributionDay[][];
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

const text = (value: unknown) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";

const getToken = () => process.env.GITHUB_TOKEN?.trim() || undefined;

/**
 * For failures that should pass on their own. For required data (profile and repos), a
 * running production server throws while regenerating the page, so Next keeps the last good
 * page. Builds and dev get null instead, so a GitHub outage never fails a build. Optional
 * data (contributions) is always null, so it can never hold back the rest of the page.
 */
function transientFailure(label: string, reason: string, required: boolean): null {
  console.warn(`GitHub ${label} request failed: ${reason}`);
  if (
    required &&
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD
  ) {
    throw new Error(`GitHub ${label} is unavailable, keeping the last good page`);
  }
  return null;
}

/** Null on failure (see transientFailure). Headers and tokens are never logged. */
async function request(label: string, url: string, init: RequestInit, required = true) {
  let status: number;
  let body: unknown = null;
  try {
    const response = await fetch(url, {
      ...init,
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    status = response.status;
    if (response.ok) body = await response.json();
  } catch {
    return transientFailure(label, "network, timeout or invalid JSON", required);
  }
  // Rate limits and server errors.
  if (status === 403 || status === 429 || status >= 500) {
    return transientFailure(label, `status ${status}`, required);
  }
  if (status !== 200) console.warn(`GitHub ${label} request failed: status ${status}`);
  return { status, body };
}

async function rest(label: string, path: string): Promise<unknown> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = getToken();
  let result = await request(label, `${API}${path}`, {
    headers: token ? { ...headers, Authorization: `Bearer ${token}` } : headers,
  });
  // An expired or bad token must not take down data that needs no token.
  if (token && result?.status === 401) {
    result = await request(label, `${API}${path}`, { headers });
  }
  return result?.body ?? null;
}

export async function getProfile(): Promise<Profile | null> {
  const data = await rest("profile", `/users/${GITHUB_USERNAME}`);
  if (
    !isObject(data) ||
    typeof data.login !== "string" ||
    typeof data.avatar_url !== "string" ||
    !data.avatar_url.startsWith("https://avatars.githubusercontent.com/") ||
    !isCount(data.public_repos)
  ) {
    return null;
  }
  return {
    name: text(data.name) || data.login,
    avatarUrl: data.avatar_url,
    bio: text(data.bio),
    publicRepos: data.public_repos,
  };
}

function toRepo(item: unknown): Repo | null {
  if (!isObject(item) || item.fork !== false) return null;
  const { name, html_url: url, stargazers_count: stars, forks_count: forks } = item;
  const pushedAt = item.pushed_at ?? item.updated_at;
  if (
    typeof name !== "string" ||
    typeof url !== "string" ||
    !url.startsWith("https://github.com/") ||
    !isCount(stars) ||
    !isCount(forks) ||
    typeof pushedAt !== "string" ||
    Number.isNaN(Date.parse(pushedAt))
  ) {
    return null;
  }
  return {
    name,
    url,
    description: text(item.description),
    language: text(item.language) || null,
    stars,
    forks,
    pushedAt,
  };
}

/** Top non-fork repos by stars, then most recent push. Null means the request failed. */
export async function getTopRepos(): Promise<Repo[] | null> {
  const data = await rest("repos", `/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`);
  if (!Array.isArray(data)) return null;
  return data
    .map(toRepo)
    .filter((repo) => repo !== null)
    .sort((a, b) => b.stars - a.stars || Date.parse(b.pushedAt) - Date.parse(a.pushedAt))
    .slice(0, REPO_COUNT);
}

const CONTRIBUTIONS_QUERY = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

function toDay(item: unknown): ContributionDay | null {
  if (!isObject(item)) return null;
  const { date, contributionCount: count, contributionLevel: level } = item;
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !isCount(count) ||
    typeof level !== "string" ||
    !Object.hasOwn(LEVELS, level)
  ) {
    return null;
  }
  return { date, count, level: LEVELS[level as keyof typeof LEVELS] };
}

/** Never throws. Null when there is no token or on any failure, which hides the heatmap. */
export async function getContributions(): Promise<Contributions | null> {
  const token = getToken();
  if (!token) return null;

  const init: RequestInit = {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: CONTRIBUTIONS_QUERY, variables: { login: GITHUB_USERNAME } }),
  };
  const result = await request("contributions", `${API}/graphql`, init, false);
  const body = result?.body;
  if (!isObject(body)) return null;
  // Includes GraphQL rate limits, which arrive with status 200.
  if (body.errors) return transientFailure("contributions", "query returned errors", false);

  const data = isObject(body.data) ? body.data : null;
  const user = isObject(data?.user) ? data.user : null;
  const collection = isObject(user?.contributionsCollection) ? user.contributionsCollection : null;
  const calendar = isObject(collection?.contributionCalendar)
    ? collection.contributionCalendar
    : null;
  if (!calendar || !isCount(calendar.totalContributions) || !Array.isArray(calendar.weeks)) {
    return null;
  }

  const weeks = calendar.weeks
    .map((week: unknown) =>
      isObject(week) && Array.isArray(week.contributionDays)
        ? week.contributionDays.map(toDay).filter((day) => day !== null)
        : [],
    )
    .filter((week) => week.length > 0);

  return weeks.length ? { total: calendar.totalContributions, weeks } : null;
}
