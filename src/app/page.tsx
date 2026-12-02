import Link from "next/link";
import {
  ArrowUpRight,
  CaretRight,
  RocketLaunch,
  SealCheck,
  Trophy,
} from "@phosphor-icons/react/ssr";
import { getActiveCycle, cycleLabel } from "@/lib/cycles";
import { getMonthlyLeaderboardProjects, getRankedProjectsForCycle } from "@/lib/queries";
import { getCurrentStudent } from "@/lib/auth";
import { Hero } from "@/components/hero";
import { HomeLeaderboard } from "@/components/home-leaderboard";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";

  const student = await getCurrentStudent();
  const cycle = await getActiveCycle();
  const [projects, monthlyProjects] = await Promise.all([
    getRankedProjectsForCycle(cycle.id, student?.id ?? null),
    getMonthlyLeaderboardProjects(cycle.month, cycle.year, student?.id ?? null),
  ]);

  const votingOpen =
    cycle.status === "ACTIVE" && new Date(cycle.endDate).getTime() > Date.now();

  return (
    <>
      <Hero
        cycleLabel={cycleLabel(cycle)}
        endDate={new Date(cycle.endDate).toISOString()}
        signedIn={Boolean(student)}
        viewerName={student ? student.displayName?.trim() || student.fullName : null}
        viewerId={student?.id ?? null}
        totalBuilds={projects.length}
        query={query}
      />

      <HomeLeaderboard
        weeklyProjects={projects}
        monthlyProjects={monthlyProjects}
        votingOpen={votingOpen}
        viewerId={student?.id ?? null}
        query={query}
      />

      <section aria-labelledby="how-it-works" className="mt-12 border-t border-border pt-8 sm:mt-16">
        <div className="flex items-center justify-between gap-3">
          <h2 id="how-it-works" className="text-sm font-semibold tracking-tight">
            How it works
          </h2>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Launch a build <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ol className="mt-4 grid gap-2 sm:grid-cols-3">
          {[
            {
              icon: SealCheck,
              title: "Verify your ID",
              body: "One photo of your FUTA student ID. Your name and matric number are read for you.",
            },
            {
              icon: RocketLaunch,
              title: "Ship and submit",
              body: "Add your build with a demo, repo, stack and screenshots before the week locks.",
            },
            {
              icon: Trophy,
              title: "Claim the week",
              body: "Verified students upvote all week. Voting locks Monday 00:00 WAT and #1 is archived.",
            },
          ].map((step, i) => (
            <li key={step.title} className="rounded-2xl bg-muted/50 p-4">
              <div className="flex items-center justify-between">
                <step.icon className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono text-[10px] tabular-nums text-subtle">
                  0{i + 1}
                </span>
              </div>
              <p className="mt-2.5 text-[13px] font-medium">{step.title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-10 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <span>Voting locks Monday 00:00 WAT</span>
        <span className="text-subtle" aria-hidden>
          ·
        </span>
        <Link
          href="/archive"
          className="inline-flex items-center gap-0.5 transition-colors hover:text-foreground"
        >
          Past weeks <CaretRight className="h-3 w-3" />
        </Link>
      </p>
    </>
  );
}
