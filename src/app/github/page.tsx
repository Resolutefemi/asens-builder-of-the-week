import Link from "next/link";
import {
  ArrowUpRight,
  ChatCircle,
  GitBranch,
  GithubLogo,
  Star,
  Users,
} from "@phosphor-icons/react/ssr";
import { db } from "@/lib/db";
import { getCurrentStudent } from "@/lib/auth";
import { githubPoints, isGitHubStale, syncGitHubStudent } from "@/lib/github";
import { Avatar } from "@/components/avatar";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "GitHub Leaderboards" };

type Boarder = {
  id: string;
  name: string;
  username: string | null;
  avatarUrl: string | null;
  avatarMediaId: string | null;
};

function publicName(s: { displayName: string | null; fullName: string }) {
  return s.displayName?.trim() || s.fullName;
}

function BoardRow({
  rank,
  person,
  value,
  unit,
}: {
  rank: number;
  person: Boarder;
  value: number;
  unit: string;
}) {
  return (
    <li>
      <Link
        href={`/builder/${person.id}`}
        className="flex items-center gap-2.5 rounded-full bg-muted/40 px-2.5 py-1.5 transition-colors hover:bg-muted/70"
      >
        <span className="w-4 shrink-0 font-mono text-[11px] tabular-nums text-subtle">
          {rank}
        </span>
        {person.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={person.avatarUrl}
            alt=""
            loading="lazy"
            className="h-7 w-7 shrink-0 rounded-full border border-border"
          />
        ) : (
          <Avatar
            mediaId={person.avatarMediaId}
            name={person.name}
            className="h-7 w-7 text-[10px]"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">{person.name}</p>
          {person.username && (
            <p className="truncate font-mono text-[10px] text-subtle">@{person.username}</p>
          )}
        </div>
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
          {value} {value === 1 ? unit.replace(/s$/, "") : unit}
        </span>
      </Link>
    </li>
  );
}

export default async function GitHubBoardPage() {
  const viewer = await getCurrentStudent();

  // Keep the signed-in builder's numbers current without a cron dependency.
  if (viewer?.githubUsername && isGitHubStale(viewer.githubSyncedAt)) {
    try {
      await syncGitHubStudent(viewer.id, viewer.githubUsername);
    } catch {
      // A failed refresh should never take the board down.
    }
  }

  const [linked, commenters] = await Promise.all([
    db.student.findMany({
      where: { githubUsername: { not: null } },
      select: {
        id: true,
        fullName: true,
        displayName: true,
        githubUsername: true,
        githubAvatarUrl: true,
        avatarMediaId: true,
        githubFollowers: true,
        githubFollowing: true,
        githubPublicRepos: true,
        githubStars: true,
        githubCommits: true,
        githubLanguages: true,
        githubSyncedAt: true,
      },
    }),
    db.student.findMany({
      select: {
        id: true,
        fullName: true,
        displayName: true,
        avatarMediaId: true,
        _count: { select: { comments: true } },
      },
      orderBy: { comments: { _count: "desc" } },
      take: 10,
    }),
  ]);

  const people: Array<
    Boarder & {
      followers: number;
      stars: number;
      commits: number;
      publicRepos: number;
      languages: string[];
      points: number;
      syncedAt: Date | null;
    }
  > = linked.map((s) => ({
    id: s.id,
    name: publicName(s),
    username: s.githubUsername,
    avatarUrl: s.githubAvatarUrl,
    avatarMediaId: s.avatarMediaId,
    followers: s.githubFollowers,
    stars: s.githubStars,
    commits: s.githubCommits,
    publicRepos: s.githubPublicRepos,
    languages: s.githubLanguages,
    points: githubPoints({
      followers: s.githubFollowers,
      stars: s.githubStars,
      commits: s.githubCommits,
      publicRepos: s.githubPublicRepos,
    }),
    syncedAt: s.githubSyncedAt,
  }));

  const byPoints = [...people].sort((a, b) => b.points - a.points).slice(0, 10);
  const byFollowers = [...people].sort((a, b) => b.followers - a.followers).slice(0, 10);
  const byCommits = [...people].sort((a, b) => b.commits - a.commits).slice(0, 10);

  const languageTotals = new Map<string, number>();
  for (const person of people) {
    for (const language of person.languages) {
      languageTotals.set(language, (languageTotals.get(language) ?? 0) + 1);
    }
  }
  const stacks = [...languageTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14);

  const latestSync = people.reduce<Date | null>((latest, p) => {
    if (!p.syncedAt) return latest;
    return !latest || p.syncedAt > latest ? p.syncedAt : latest;
  }, null);

  return (
    <div data-wide className="mx-auto w-full max-w-5xl py-10 sm:py-16">
      <div className="border-b border-border pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
          Open source boards
        </p>
        <h1 className="font-display mt-2 text-[26px] font-bold leading-[1.1] tracking-tight sm:text-4xl">
          GitHub, ranked
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Link your GitHub once and the board reads your followers, commits,
          stars and languages straight from the GitHub API. Numbers refresh
          daily, so the ranking follows the work — not the claims.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {viewer?.githubUsername ? (
          <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium">
            <GithubLogo className="h-3.5 w-3.5" />
            Linked as @{viewer.githubUsername}
          </span>
        ) : (
          <Link href="/settings" className="btn-primary h-10">
            <GithubLogo className="h-4 w-4" />
            <span className="text-[13px]">Link your GitHub</span>
          </Link>
        )}
        <Link
          href="/leaderboard"
          className="glass-btn inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          Skill tracks <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        {latestSync && (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
            synced {timeAgo(latestSync)}
          </span>
        )}
      </div>

      {people.length === 0 ? (
        <div className="glass mt-8 flex flex-col items-center gap-2 rounded-3xl border-dashed px-6 py-16 text-center">
          <GithubLogo className="h-8 w-8 text-subtle" />
          <p className="text-sm font-medium">No GitHub accounts linked yet</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Add your username in settings and your followers, commits and
            languages land on this board automatically.
          </p>
          <Link href="/settings" className="btn-primary mt-2 h-10">
            <span className="text-[13px]">Link GitHub</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <section className="glass rounded-3xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display flex items-center gap-1.5 text-base font-semibold tracking-tight">
                  <GithubLogo className="h-4 w-4" /> Overall
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                  points
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Followers ×3, stars ×2, repos ×2, every 10 commits +1.
              </p>
              <ol className="mt-4 flex flex-col gap-1.5">
                {byPoints.map((p, i) => (
                  <BoardRow key={p.id} rank={i + 1} person={p} value={p.points} unit="pts" />
                ))}
              </ol>
            </section>

            <section className="glass rounded-3xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display flex items-center gap-1.5 text-base font-semibold tracking-tight">
                  <Users className="h-4 w-4" /> Followers
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                  reach
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Who the open-source world is watching.
              </p>
              <ol className="mt-4 flex flex-col gap-1.5">
                {byFollowers.map((p, i) => (
                  <BoardRow
                    key={p.id}
                    rank={i + 1}
                    person={p}
                    value={p.followers}
                    unit="followers"
                  />
                ))}
              </ol>
            </section>

            <section className="glass rounded-3xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display flex items-center gap-1.5 text-base font-semibold tracking-tight">
                  <GitBranch className="h-4 w-4" /> Commits
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                  shipped
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Total commits authored across public repositories.
              </p>
              <ol className="mt-4 flex flex-col gap-1.5">
                {byCommits.map((p, i) => (
                  <BoardRow
                    key={p.id}
                    rank={i + 1}
                    person={p}
                    value={p.commits}
                    unit="commits"
                  />
                ))}
              </ol>
            </section>

            <section className="glass rounded-3xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display flex items-center gap-1.5 text-base font-semibold tracking-tight">
                  <ChatCircle className="h-4 w-4" /> Comment leaders
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                  helpful
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Feedback given on other people&apos;s builds.
              </p>
              <ol className="mt-4 flex flex-col gap-1.5">
                {commenters
                  .filter((c) => c._count.comments > 0)
                  .map((c, i) => (
                    <BoardRow
                      key={c.id}
                      rank={i + 1}
                      person={{
                        id: c.id,
                        name: publicName(c),
                        username: null,
                        avatarUrl: null,
                        avatarMediaId: c.avatarMediaId,
                      }}
                      value={c._count.comments}
                      unit="comments"
                    />
                  ))}
                {commenters.every((c) => c._count.comments === 0) && (
                  <li className="rounded-2xl border border-dashed border-border px-3 py-4 text-center text-xs text-subtle">
                    No feedback yet. Be the first to review a build.
                  </li>
                )}
              </ol>
            </section>
          </div>

          {stacks.length > 0 && (
            <section className="glass mt-4 rounded-3xl p-5" aria-labelledby="stacks">
              <h2
                id="stacks"
                className="font-display flex items-center gap-1.5 text-base font-semibold tracking-tight"
              >
                <Star className="h-4 w-4" /> Stacks in the department
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Languages across every linked GitHub account.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {stacks.map(([language, count]) => (
                  <span
                    key={language}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 font-mono text-[11px]"
                  >
                    {language}
                    <span className="text-subtle tabular-nums">{count}</span>
                  </span>
                ))}
              </div>
            </section>
          )}

          <p className="mt-6 text-center text-[11px] leading-relaxed text-subtle">
            Ranked from public GitHub data only. Linking is verified against the
            GitHub API — one account per student.
          </p>
        </>
      )}
    </div>
  );
}
