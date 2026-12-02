"use client";

import Link from "next/link";
import { ArrowUpRight, GithubLogo } from "@phosphor-icons/react/ssr";
import type { RankedProject } from "@/lib/queries";
import { Avatar } from "./avatar";
import { UpvoteButton } from "./upvote-button";
import { cn, initialsOf } from "@/lib/utils";
import { mediaUrl } from "@/lib/media-url";

const ROW_GRID =
  "grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 md:grid-cols-[2rem_minmax(0,1.7fr)_minmax(0,1fr)_4.5rem_2.5rem] md:gap-x-3";

function Thumb({ project }: { project: RankedProject }) {
  const src = mediaUrl(project.thumbnailMediaId);
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover"
        loading="lazy"
      />
    );
  }
  return (
    <span className="flex h-full w-full items-center justify-center bg-card text-[10px] font-semibold text-muted-foreground">
      {initialsOf(project.title).slice(0, 2)}
    </span>
  );
}

export function HomeTable({
  projects,
  startRank,
  votingOpen,
  viewerId,
}: {
  projects: RankedProject[];
  startRank: number;
  votingOpen: boolean;
  viewerId: string | null;
}) {
  return (
    <div className="mt-4">
      {/* Column labels */}
      <div
        className={cn(
          ROW_GRID,
          "px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle md:px-5"
        )}
        aria-hidden
      >
        <span>#</span>
        <span>Build</span>
        <span className="hidden md:block">Builder</span>
        <span className="text-center md:text-left">Votes</span>
        <span />
      </div>

      <ol className="flex flex-col gap-1.5">
        {projects.map((project, index) => {
          const rank = startRank + index;
          const isOwn = viewerId !== null && project.builder.id === viewerId;

          return (
            <li
              key={project.id}
              data-own={isOwn}
              className={cn(ROW_GRID, "board-row px-3 py-2.5 md:px-5")}
            >
              <span className="text-sm tabular-nums text-muted-foreground">{rank}</span>

              <div className="flex min-w-0 items-center gap-2.5">
                <Link
                  href={`/project/${project.slug}`}
                  className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-border bg-card"
                  aria-label={project.title}
                >
                  <Thumb project={project} />
                </Link>
                <div className="min-w-0">
                  <Link
                    href={`/project/${project.slug}`}
                    className="block truncate text-[13px] font-semibold tracking-tight transition-opacity hover:opacity-75"
                  >
                    {project.title}
                  </Link>
                  <p className="truncate text-[11px] text-muted-foreground md:hidden">
                    {project.builder.fullName}
                  </p>
                  <p className="hidden truncate text-[11px] text-muted-foreground md:block">
                    {project.techStack.length > 0
                      ? project.techStack.slice(0, 3).join(" · ")
                      : project.tagline}
                  </p>
                </div>
              </div>

              <Link
                href={`/builder/${project.builder.matricNumber.replaceAll("/", "-")}`}
                className="hidden min-w-0 items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground md:flex"
              >
                <Avatar
                  mediaId={project.builder.avatarMediaId}
                  name={project.builder.fullName}
                  className="h-6 w-6 text-[10px]"
                />
                <span className="truncate">{project.builder.fullName}</span>
              </Link>

              <div className="flex justify-start">
                <UpvoteButton
                  projectId={project.id}
                  initialCount={project.voteCount}
                  initialVoted={project.hasVoted}
                  signedIn={viewerId !== null}
                  isOwn={isOwn}
                  votingOpen={votingOpen}
                  size="sm"
                />
              </div>

              <div className="hidden items-center justify-end gap-1 md:flex">
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} repository`}
                    title="Repository"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                  >
                    <GithubLogo className="h-4 w-4" />
                  </a>
                )}
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} live demo`}
                    title="Live demo"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
