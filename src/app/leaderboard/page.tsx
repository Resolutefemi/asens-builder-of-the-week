import Link from "next/link";
import { ArrowUpRight, Trophy } from "@phosphor-icons/react/ssr";
import { getBuildersDirectory } from "@/lib/queries";
import { TRACKS } from "@/lib/tracks";
import { Avatar } from "@/components/avatar";
import { levelLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Skill Leaderboards" };

export default async function LeaderboardsPage() {
  const builders = await getBuildersDirectory();

  const ranked = (track: string) =>
    builders
      .filter((b) => b.track === track)
      .sort(
        (a, b) =>
          b.wins - a.wins ||
          b.totalUpvotes - a.totalUpvotes ||
          b.launches - a.launches ||
          a.fullName.localeCompare(b.fullName)
      );

  const untracked = builders.filter((b) => !b.track).length;

  return (
    <div data-wide className="mx-auto w-full max-w-6xl py-10 sm:py-16">
      <div className="mb-8 border-b border-border pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
          Skill leaderboards
        </p>
        <h1 className="font-display mt-2 text-[26px] font-bold leading-[1.1] tracking-tight sm:text-4xl">
          Every track, its own race
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Nobody gets ranked across disciplines. Pick your lane — frontend,
          backend, DevOps, UI/UX, product or graphic design — and climb the board
          that belongs to the work you actually do.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TRACKS.map((track) => {
          const top = ranked(track.slug).slice(0, 3);
          const count = builders.filter((b) => b.track === track.slug).length;

          return (
            <section key={track.slug} className="glass flex flex-col gap-4 rounded-3xl p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-base font-semibold tracking-tight">
                    {track.label}
                  </h2>
                  <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
                    {count} {count === 1 ? "builder" : "builders"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {track.blurb}
                </p>
              </div>

              {top.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border px-3 py-4 text-center text-xs text-subtle">
                  No builders yet. Be the first on this board.
                </p>
              ) : (
                <ol className="flex flex-col gap-1.5">
                  {top.map((b, i) => (
                    <li
                      key={b.id}
                      className="flex items-center gap-2.5 rounded-full bg-muted/50 px-2.5 py-1.5"
                    >
                      <span className="w-4 shrink-0 font-mono text-[11px] tabular-nums text-subtle">
                        {i + 1}
                      </span>
                      <Avatar
                        mediaId={b.avatarMediaId}
                        name={b.fullName}
                        className="h-7 w-7 text-[10px]"
                      />
                      <Link
                        href={`/builder/${b.id}`}
                        className="min-w-0 flex-1 truncate text-xs font-medium transition-opacity hover:opacity-75"
                      >
                        {b.fullName}
                      </Link>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                        {b.totalUpvotes}▲{b.wins > 0 ? ` · ${b.wins}W` : ""}
                      </span>
                    </li>
                  ))}
                </ol>
              )}

              <Link
                href={`/leaderboard/${track.slug}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Open leaderboard <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </section>
          );
        })}
      </div>

      {untracked > 0 && (
        <p className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <Trophy className="h-3.5 w-3.5 text-subtle" />
          {untracked} {untracked === 1 ? "builder has" : "builders have"} not picked
          a track yet.{" "}
          <Link href="/settings" className="underline underline-offset-4 hover:text-foreground">
            Choose yours
          </Link>
        </p>
      )}
    </div>
  );
}
