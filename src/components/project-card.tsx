import Link from "next/link";
import { ArrowUpRight, GithubLogo } from "@phosphor-icons/react/ssr";
import type { RankedProject } from "@/lib/queries";
import { Avatar } from "./avatar";
import { TechPills } from "./tech-pills";
import { UpvoteButton } from "./upvote-button";
import { cn, initialsOf, levelLabel } from "@/lib/utils";
import { mediaUrl } from "@/lib/media-url";

function Thumb({ project }: { project: RankedProject }) {
  const src = mediaUrl(project.thumbnailMediaId);
  if (src) {
    return (
      <img
        src={src}
        alt={`${project.title} thumbnail`}
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <span className="font-display text-lg font-bold tracking-tight text-subtle">
        {initialsOf(project.title).slice(0, 2)}
      </span>
    </div>
  );
}

export function ProjectCard({
  project,
  rank,
  votingOpen,
  viewerId,
  showWinner = false,
}: {
  project: RankedProject;
  rank: number;
  votingOpen: boolean;
  viewerId: string | null;
  showWinner?: boolean;
}) {
  const isOwn = viewerId !== null && project.builder.id === viewerId;

  return (
    <article className="glass glass-lift group relative flex flex-col gap-3 rounded-3xl p-3.5 sm:gap-3.5 sm:p-5">
      <div className="flex flex-row items-start gap-3 sm:items-center sm:gap-5">
        {rank > 0 && (
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold tabular-nums sm:h-8 sm:w-8 sm:rounded-xl sm:text-sm",
              rank === 1
                ? "bg-gold/15 text-gold"
                : rank <= 3
                  ? "bg-muted text-foreground"
                  : "text-subtle"
            )}
          >
            {rank}
          </span>
        )}

        <Link
          href={`/project/${project.slug}`}
          className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border transition-transform group-hover:scale-[1.03] sm:h-20 sm:w-20 sm:rounded-2xl"
          aria-label={`Open ${project.title}`}
        >
          <Thumb project={project} />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              href={`/project/${project.slug}`}
              className="font-display truncate text-[15px] font-bold tracking-tight transition-opacity hover:opacity-80 sm:text-lg"
            >
              {project.title}
            </Link>
            {showWinner && project.winnerCycleId && (
              <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-gold">
                Winner
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground sm:text-sm">
            {project.tagline}
          </p>
          <TechPills tags={project.techStack} className="mt-2" max={4} />
        </div>

        {/* Phones vote from the footer row so the title gets the width. */}
        <div className="ml-auto hidden shrink-0 flex-col items-end gap-2 sm:flex">
          <UpvoteButton
            projectId={project.id}
            initialCount={project.voteCount}
            initialVoted={project.hasVoted}
            signedIn={viewerId !== null}
            isOwn={isOwn}
            votingOpen={votingOpen}
            size="sm"
          />
          <div className="flex items-center gap-1.5">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open live demo"
                title="Live demo"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open GitHub repository"
                title="GitHub repository"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
              >
                <GithubLogo className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 sm:pt-3">
        <Link
          href={`/builder/${project.builder.matricNumber.replaceAll("/", "-")}`}
          className="flex min-w-0 w-fit items-center gap-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground sm:gap-2 sm:text-sm"
        >
          <Avatar mediaId={project.builder.avatarMediaId} name={project.builder.fullName} className="h-5 w-5 text-[9px] sm:h-6 sm:w-6 sm:text-[10px]" />
          <span className="truncate font-medium">{project.builder.fullName}</span>
          {project.builder.level && (
            <span className="hidden shrink-0 rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-subtle sm:inline">
              {levelLabel(project.builder.level)}
            </span>
          )}
        </Link>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="sm:hidden">
            <UpvoteButton
              projectId={project.id}
              initialCount={project.voteCount}
              initialVoted={project.hasVoted}
              signedIn={viewerId !== null}
              isOwn={isOwn}
              votingOpen={votingOpen}
              size="sm"
            />
          </span>
          <Link
            href={`/project/${project.slug}`}
            className="font-mono text-[10.5px] text-subtle transition-colors hover:text-foreground sm:text-[11px]"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
