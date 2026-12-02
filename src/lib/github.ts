import { db } from "./db";

/** GitHub username verification + public statistics (no OAuth, zero cost). */
export type GitHubProfile = {
  login: string;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  bio: string | null;
};

export type GitHubStats = {
  login: string;
  avatarUrl: string;
  followers: number;
  following: number;
  publicRepos: number;
  stars: number;
  commits: number;
  languages: string[];
};

export type GitHubRepoInfo = {
  name: string;
  description: string | null;
  homepage: string | null;
  tags: string[];
};

const USERNAME_RE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;

/** Accept a bare handle, an @handle, or a full profile URL. */
export function parseGitHubUsername(raw: string): string | null {
  const clean = raw
    .trim()
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\/.*$/, "");
  return USERNAME_RE.test(clean) ? clean : null;
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "asens-showcase",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function fetchGitHubProfile(
  username: string
): Promise<GitHubProfile | null> {
  const clean = parseGitHubUsername(username);
  if (!clean) return null;

  try {
    const res = await fetch(`https://api.github.com/users/${clean}`, {
      headers: githubHeaders(),
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as GitHubProfile & { message?: string };
    if (data.message) return null;
    return {
      login: data.login,
      avatar_url: data.avatar_url,
      html_url: data.html_url,
      public_repos: data.public_repos ?? 0,
      followers: data.followers ?? 0,
      following: data.following ?? 0,
      bio: data.bio ?? null,
    };
  } catch {
    return null;
  }
}

type GitHubRepo = {
  full_name?: string;
  language?: string | null;
  stargazers_count?: number;
  fork?: boolean;
};

/**
 * Everything the GitHub boards rank on: followers, repos, stars, commits and
 * the languages the account actually writes. Commits use the search API when
 * a token is configured and fall back to counting the author's commits on
 * their most recent own repos otherwise.
 */
export async function fetchGitHubStats(username: string): Promise<GitHubStats | null> {
  const login = parseGitHubUsername(username);
  if (!login) return null;
  const headers = githubHeaders();

  try {
    const userRes = await fetch(`https://api.github.com/users/${login}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!userRes.ok) return null;
    const user = (await userRes.json()) as GitHubProfile & { message?: string };
    if (user.message) return null;

    const reposRes = await fetch(
      `https://api.github.com/users/${login}/repos?per_page=100&sort=pushed`,
      { headers, signal: AbortSignal.timeout(8000) }
    );
    const repos = reposRes.ok ? ((await reposRes.json()) as GitHubRepo[]) : [];

    const ownRepos = repos.filter((r) => !r.fork);
    const stars = ownRepos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);

    const languageCounts = new Map<string, number>();
    for (const repo of ownRepos) {
      if (!repo.language) continue;
      languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1);
    }
    const languages = [...languageCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name)
      .slice(0, 6);

    return {
      login: user.login,
      avatarUrl: user.avatar_url,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      publicRepos: user.public_repos ?? ownRepos.length,
      stars,
      commits: await countCommits(login, ownRepos, headers),
      languages,
    };
  } catch {
    return null;
  }
}

async function countCommits(
  login: string,
  ownRepos: GitHubRepo[],
  headers: Record<string, string>
): Promise<number> {
  if (process.env.GITHUB_TOKEN) {
    try {
      const res = await fetch(
        `https://api.github.com/search/commits?q=author:${login}&per_page=1`,
        { headers, signal: AbortSignal.timeout(8000) }
      );
      if (res.ok) {
        const data = (await res.json()) as { total_count?: number };
        return data.total_count ?? 0;
      }
    } catch {
      // fall through to the per-repo count
    }
  }

  let total = 0;
  for (const repo of ownRepos.slice(0, 6)) {
    if (!repo.full_name) continue;
    try {
      const res = await fetch(
        `https://api.github.com/repos/${repo.full_name}/commits?author=${login}&per_page=1`,
        { headers, signal: AbortSignal.timeout(8000) }
      );
      if (!res.ok) continue;
      const last = res.headers.get("link")?.match(/[?&]page=(\d+)>; rel="last"/)?.[1];
      total += last ? Number(last) : 1;
    } catch {
      // ignore individual repo failures
    }
  }
  return total;
}

/**
 * One score for the overall GitHub board. Weighted so a popular account
 * cannot be beaten by a repo-farm: followers and stars carry the most,
 * commits are divided so bulk does not dominate.
 */
export function githubPoints(stats: {
  followers: number;
  stars: number;
  commits: number;
  publicRepos: number;
}): number {
  return (
    stats.followers * 3 +
    stats.stars * 2 +
    Math.floor(stats.commits / 10) +
    stats.publicRepos * 2
  );
}

/** Stats older than a day are refreshed the next time they are needed. */
export function isGitHubStale(syncedAt: Date | null): boolean {
  if (!syncedAt) return true;
  return Date.now() - syncedAt.getTime() > 24 * 60 * 60 * 1000;
}

/** Pull fresh GitHub numbers for one student and store the snapshot. */
export async function syncGitHubStudent(studentId: string, username: string) {
  const stats = await fetchGitHubStats(username);
  if (!stats) return null;
  await db.student.update({
    where: { id: studentId },
    data: {
      githubUsername: stats.login,
      githubFollowers: stats.followers,
      githubFollowing: stats.following,
      githubPublicRepos: stats.publicRepos,
      githubStars: stats.stars,
      githubCommits: stats.commits,
      githubLanguages: stats.languages,
      githubAvatarUrl: stats.avatarUrl,
      githubSyncedAt: new Date(),
    },
  });
  return stats;
}

export async function fetchGitHubRepo(
  repoUrl: string
): Promise<GitHubRepoInfo | null> {
  const match = repoUrl
    .trim()
    .match(/^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git|\/.*)?$/i);
  if (!match) return null;
  const [, owner, repo] = match;

  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: githubHeaders(),
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      name?: string;
      description?: string | null;
      homepage?: string | null;
      language?: string | null;
      topics?: string[];
    };

    const rawTags = [
      ...(data.language ? [data.language] : []),
      ...(Array.isArray(data.topics) ? data.topics : []),
    ];
    const seen = new Set<string>();
    const tags: string[] = [];
    for (const t of rawTags) {
      const clean = t.trim();
      if (!clean || clean.length > 24) continue;
      const lower = clean.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      tags.push(clean);
      if (tags.length >= 8) break;
    }

    return {
      name: data.name ?? repo,
      description: data.description ?? null,
      homepage:
        data.homepage && /^https?:\/\//i.test(data.homepage) ? data.homepage : null,
      tags,
    };
  } catch {
    return null;
  }
}
