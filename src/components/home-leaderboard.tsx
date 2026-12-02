"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CaretLeft, CaretRight } from "@phosphor-icons/react/ssr";
import type { RankedProject } from "@/lib/queries";
import { Podium } from "./podium";
import { HomeTable } from "./home-table";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

type Sort = "rank" | "newest";

export function HomeLeaderboard({
  weeklyProjects,
  monthlyProjects,
  votingOpen,
  viewerId,
  query = "",
}: {
  weeklyProjects: RankedProject[];
  monthlyProjects: RankedProject[];
  votingOpen: boolean;
  viewerId: string | null;
  query?: string;
}) {
  const [board, setBoard] = useState<"weekly" | "monthly">("weekly");
  const [sort, setSort] = useState<Sort>("rank");
  const [page, setPage] = useState(1);

  const source = board === "weekly" ? weeklyProjects : monthlyProjects;
  const boardVotingOpen = board === "weekly" ? votingOpen : false;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? source.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.tagline.toLowerCase().includes(q) ||
            p.builder.fullName.toLowerCase().includes(q) ||
            p.builder.matricNumber.toLowerCase().includes(q) ||
            p.techStack.some((t) => t.toLowerCase().includes(q))
        )
      : source;

    if (sort === "newest") {
      return [...filtered].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return filtered;
  }, [source, query, sort]);

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const top3 = list.slice(0, 3);

  return (
    <section aria-label="Project leaderboard" className="mt-9 scroll-mt-8 sm:mt-12">
      {/* Timeframe switch */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="segmented" role="tablist" aria-label="Leaderboard period">
          <button
            type="button"
            role="tab"
            aria-selected={board === "weekly"}
            data-active={board === "weekly"}
            onClick={() => {
              setBoard("weekly");
              setPage(1);
            }}
            className="segmented-item"
          >
            This week
            <span className="tabular-nums text-subtle">{weeklyProjects.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={board === "monthly"}
            data-active={board === "monthly"}
            onClick={() => {
              setBoard("monthly");
              setPage(1);
            }}
            className="segmented-item"
          >
            This month
            <span className="tabular-nums text-subtle">{monthlyProjects.length}</span>
          </button>
        </div>
      </div>

      {/* Top three */}
      {top3.length > 0 ? (
        <div className="mt-8 sm:mt-10">
          <Podium top3={top3} votingOpen={boardVotingOpen} viewerId={viewerId} />
        </div>
      ) : null}

      {/* Ranked table */}
      <div className="mt-9 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold tracking-tight">
            {board === "weekly" ? "Weekly leaderboard" : "Monthly leaderboard"}
          </h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {query.trim()
              ? `${list.length} ${list.length === 1 ? "match" : "matches"} for “${query.trim()}”`
              : `${list.length} ${list.length === 1 ? "build" : "builds"} ranked by upvotes`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[10px] uppercase tracking-[0.1em] text-subtle sm:block">
            Sort
          </span>
          <div className="segmented" role="group" aria-label="Sort builds">
            <button
              type="button"
              data-active={sort === "rank"}
              onClick={() => {
                setSort("rank");
                setPage(1);
              }}
              className="segmented-item"
            >
              Rank
            </button>
            <button
              type="button"
              data-active={sort === "newest"}
              onClick={() => {
                setSort("newest");
                setPage(1);
              }}
              className="segmented-item"
            >
              Newest
            </button>
          </div>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-14 text-center">
          <p className="text-sm font-medium">
            {query.trim() ? "Nothing matches that search" : "No builds here yet"}
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            {query.trim()
              ? "Try a different title, builder, matric number or stack."
              : "The podium is wide open. Launch what you shipped and set the bar for the department."}
          </p>
          <Link
            href={query.trim() ? "/" : "/submit"}
            className="btn-primary mt-1 h-10"
          >
            <span className="text-[13px]">
              {query.trim() ? "Clear search" : "Launch the first build"}
              <ArrowRight className="h-3.5 w-3.5" weight="bold" />
            </span>
          </Link>
        </div>
      ) : (
        <HomeTable
          projects={pageItems}
          startRank={(current - 1) * PAGE_SIZE + 1}
          votingOpen={boardVotingOpen}
          viewerId={viewerId}
        />
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={current === 1}
            className="pill h-9 gap-1 px-3 text-xs disabled:pointer-events-none disabled:opacity-40"
          >
            <CaretLeft className="h-3 w-3" weight="bold" />
            Previous
          </button>

          <span className="px-1 text-[11px] tabular-nums text-muted-foreground sm:hidden">
            {current} / {totalPages}
          </span>

          <div className="hidden items-center gap-1 sm:flex">
            {pageNumbers(current, totalPages).map((n, i) =>
              n === null ? (
                <span key={`gap-${i}`} className="px-1 text-xs text-subtle">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={n === current ? "page" : undefined}
                  className={cn(
                    "h-8 w-8 rounded-full text-xs font-medium tabular-nums transition-colors",
                    n === current
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {n}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={current === totalPages}
            className="pill h-9 gap-1 px-3 text-xs disabled:pointer-events-none disabled:opacity-40"
          >
            Next
            <CaretRight className="h-3 w-3" weight="bold" />
          </button>
        </div>
      )}
    </section>
  );
}

/** 1 … n-1 n n+1 … last */
function pageNumbers(current: number, total: number): Array<number | null> {
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: Array<number | null> = [];
  let prev = 0;
  for (const n of sorted) {
    if (prev && n - prev > 1) out.push(null);
    out.push(n);
    prev = n;
  }
  return out;
}
