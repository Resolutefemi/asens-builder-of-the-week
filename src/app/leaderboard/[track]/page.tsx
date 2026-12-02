import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, SealCheck, Trophy } from "@phosphor-icons/react/ssr";
import { getBuildersDirectory } from "@/lib/queries";
import { TRACKS, trackBySlug } from "@/lib/tracks";
import { Avatar } from "@/components/avatar";
import { levelLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;
  const found = trackBySlug(track);
  return {
    title: found ? `${found.label} Leaderboard` : "Track not found",
  };
}

export default async function TrackLeaderboardPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;
  const found = trackBySlug(track);
  if (!found) notFound();

  const builders = (await getBuildersDirectory())
    .filter((b) => b.track === found.slug)
    .sort(
      (a, b) =>
        b.wins - a.wins ||
        b.totalUpvotes - a.totalUpvotes ||
        b.launches - a.launches ||
        a.fullName.localeCompare(b.fullName)
    );

  return (
    <div data-wide className="mx-auto w-full max-w-4xl py-10 sm:py-16">
      <Link
        href="/leaderboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All tracks
      </Link>

      <div className="mt-6 border-b border-border pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
          {found.label} leaderboard
        </p>
        <h1 className="font-display mt-2 text-[26px] font-bold leading-[1.1] tracking-tight sm:text-4xl">
          {found.label}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {found.blurb}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        {TRACKS.map((t) => (
          <Link
            key={t.slug}
            href={`/leaderboard/${t.slug}`}
            aria-current={t.slug === found.slug ? "page" : undefined}
            className={
              t.slug === found.slug
                ? "rounded-full bg-foreground px-3 py-1.5 text-[11px] font-medium text-background"
                : "rounded-full border border-border px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            }
          >
            {t.label}
          </Link>
        ))}
      </div>

      {builders.length === 0 ? (
        <div className="glass mt-6 flex flex-col items-center gap-2 rounded-3xl border-dashed px-6 py-14 text-center">
          <Trophy className="h-7 w-7 text-subtle" />
          <p className="text-sm font-medium">This board is wide open</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            No {found.label.toLowerCase()} builder has launched yet. Set your track
            in settings and ship something this week.
          </p>
          <Link href="/submit" className="btn-primary mt-2 h-10">
            <span className="text-[13px]">Launch a build</span>
          </Link>
        </div>
      ) : (
        <ol className="mt-6 flex flex-col gap-2">
          {builders.map((b, i) => (
            <li key={b.id}>
              <Link
                href={`/builder/${b.id}`}
                className="board-row grid grid-cols-[1.5rem_auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 transition-colors sm:grid-cols-[2rem_auto_minmax(0,1fr)_auto_auto] sm:px-4"
              >
                <span
                  className={
                    i === 0
                      ? "font-mono text-sm font-semibold tabular-nums text-gold"
                      : "font-mono text-sm tabular-nums text-muted-foreground"
                  }
                >
                  {i + 1}
                </span>

                <Avatar
                  mediaId={b.avatarMediaId}
                  name={b.fullName}
                  className="h-9 w-9 text-xs"
                  ringClass={
                    b.wins > 0
                      ? "ring-2 ring-gold ring-offset-2 ring-offset-background"
                      : undefined
                  }
                />

                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-[13px] font-semibold tracking-tight">
                    <span className="truncate">{b.fullName}</span>
                    <SealCheck className="h-3.5 w-3.5 shrink-0 text-foreground" />
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {b.level ? `${levelLabel(b.level)} · ` : ""}
                    {b.launches} {b.launches === 1 ? "launch" : "launches"}
                    {b.techStack.length > 0 ? ` · ${b.techStack.slice(0, 2).join(" · ")}` : ""}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-mono text-[13px] font-medium tabular-nums">
                    {b.totalUpvotes}
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-subtle">
                    upvotes
                  </p>
                </div>

                <div className="hidden text-right sm:block">
                  <p className="font-mono text-[13px] font-medium tabular-nums">{b.wins}</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-subtle">
                    wins
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}

    </div>
  );
}
