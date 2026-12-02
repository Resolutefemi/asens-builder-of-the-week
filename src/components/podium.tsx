import Link from "next/link";
import { Crown } from "@phosphor-icons/react/ssr";
import type { RankedProject } from "@/lib/queries";
import { Avatar } from "./avatar";
import { UpvoteButton } from "./upvote-button";
import { cn, initialsOf } from "@/lib/utils";
import { mediaUrl } from "@/lib/media-url";

type Slot = {
  rank: 1 | 2 | 3;
  metal: string;
  bar: string;
  avatar: string;
};

const SLOTS: Slot[] = [
  { rank: 2, metal: "silver", bar: "podium-silver h-28 sm:h-36", avatar: "h-14 w-14 sm:h-16 sm:w-16" },
  { rank: 1, metal: "gold", bar: "podium-gold h-40 sm:h-52", avatar: "h-16 w-16 sm:h-20 sm:w-20" },
  { rank: 3, metal: "bronze", bar: "podium-bronze h-24 sm:h-30", avatar: "h-12 w-12 sm:h-14 sm:w-14" },
];

export function Podium({
  top3,
  votingOpen = false,
  viewerId = null,
}: {
  top3: RankedProject[];
  votingOpen?: boolean;
  viewerId?: string | null;
}) {
  const byRank = new Map<number, RankedProject>();
  top3.slice(0, 3).forEach((p, i) => byRank.set(i + 1, p));

  return (
    <section aria-label="Top 3 podium">
      {/* Phones get readable rows; the stepped metal podium needs width. */}
      <ol className="flex flex-col gap-2 sm:hidden">
        {top3.slice(0, 3).map((project, i) => (
          <li key={project.id} className="glass flex items-center gap-3 rounded-2xl p-2.5">
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-nums",
                i === 0 ? "bg-gold/15 text-gold" : "bg-muted text-muted-foreground"
              )}
            >
              {i + 1}
            </span>
            <Link
              href={`/project/${project.slug}`}
              className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-border bg-card"
              aria-label={project.title}
            >
              <ThumbOrAvatar project={project} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link
                href={`/project/${project.slug}`}
                className="block truncate text-[13px] font-semibold tracking-tight"
              >
                {project.title}
              </Link>
              <p className="truncate text-[11px] text-muted-foreground">
                {project.builder.fullName}
              </p>
            </div>
            <UpvoteButton
              projectId={project.id}
              initialCount={project.voteCount}
              initialVoted={project.hasVoted}
              signedIn={viewerId !== null}
              isOwn={viewerId !== null && project.builder.id === viewerId}
              votingOpen={votingOpen}
              size="sm"
            />
          </li>
        ))}
      </ol>

      <div className="hidden grid-cols-3 items-end gap-4 sm:grid">
      {SLOTS.map((slot) => {
        const project = byRank.get(slot.rank);
        const isOwn = project && viewerId !== null ? project.builder.id === viewerId : false;

        return (
          <div key={slot.rank} className="flex min-w-0 flex-col items-center">
            {project ? (
              <>
                {slot.rank === 1 && (
                  <Crown className="mb-1 h-4 w-4 text-gold" weight="fill" aria-hidden />
                )}
                <Link
                  href={`/project/${project.slug}`}
                  className="flex flex-col items-center gap-1.5 transition-opacity hover:opacity-85"
                >
                  <span
                    className={cn(
                      "overflow-hidden rounded-full border-2 border-background bg-muted shadow-sm",
                      slot.avatar,
                      isOwn && "outline outline-2 outline-offset-2 outline-foreground"
                    )}
                  >
                    <ThumbOrAvatar project={project} />
                  </span>
                  <span className="max-w-full truncate text-xs font-medium tracking-tight sm:text-[13px]">
                    {project.title}
                  </span>
                  <span className="rounded-full bg-foreground/[0.07] px-2 py-0.5 text-[10px] font-medium tabular-nums text-foreground/80">
                    {project.voteCount} {project.voteCount === 1 ? "vote" : "votes"}
                  </span>
                  <span className="line-clamp-1 max-w-full px-1 text-[10px] text-muted-foreground sm:line-clamp-2">
                    {project.builder.fullName}
                  </span>
                </Link>
              </>
            ) : (
              <Link
                href="/submit"
                className="mb-1 flex flex-col items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <span
                  className={cn(
                    "flex items-center justify-center rounded-full border border-dashed border-border bg-card text-[10px] font-medium",
                    slot.avatar
                  )}
                >
                  #{slot.rank}
                </span>
                <span className="text-[11px]">Claim seat</span>
              </Link>
            )}

            <div className={cn("podium-bar mt-2 flex w-full justify-center", slot.bar)}>
              <span className="podium-rank pt-3 text-2xl sm:text-4xl">{slot.rank}</span>
            </div>
          </div>
        );
      })}
      </div>
    </section>
  );
}

function ThumbOrAvatar({ project }: { project: RankedProject }) {
  const thumb = mediaUrl(project.thumbnailMediaId);
  if (thumb) {
    return <img src={thumb} alt="" className="h-full w-full object-cover" />;
  }
  return (
    <span className="flex h-full w-full items-center justify-center bg-muted text-[11px] font-semibold text-muted-foreground">
      {initialsOf(project.title).slice(0, 2)}
    </span>
  );
}

export function MonthlyTopCard({
  item,
}: {
  item: {
    month: number;
    year: number;
    builder: RankedProject["builder"];
    projectTitle: string;
    projectSlug: string;
    voteCount: number;
  };
}) {
  return (
    <Link
      href={`/project/${item.projectSlug}`}
      className="glass glass-lift flex items-center gap-3 rounded-2xl p-4"
    >
      <Avatar mediaId={item.builder.avatarMediaId} name={item.builder.fullName} className="h-10 w-10 text-sm" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-[0.18em] text-subtle">
          Top builder ·{" "}
          {new Date(Date.UTC(item.year, item.month - 1, 1)).toLocaleDateString("en-NG", {
            month: "long",
            year: "numeric",
          })}
        </p>
        <p className="mt-0.5 truncate text-sm font-semibold">{item.builder.fullName}</p>
        <p className="truncate text-xs text-muted-foreground">
          {item.projectTitle} · {item.voteCount} votes
        </p>
      </div>
    </Link>
  );
}
