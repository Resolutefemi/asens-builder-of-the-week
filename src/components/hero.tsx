import Link from "next/link";
import { MagnifyingGlass, ArrowRight, ArrowUpRight } from "@phosphor-icons/react/ssr";
import { Countdown } from "./countdown";

export function Hero({
  cycleLabel,
  endDate,
  signedIn,
  viewerName,
  viewerMatric,
  totalBuilds,
  query = "",
}: {
  cycleLabel: string;
  endDate: string;
  signedIn: boolean;
  viewerName?: string | null;
  viewerMatric?: string | null;
  totalBuilds: number;
  query?: string;
}) {
  const profileHref =
    signedIn && viewerMatric ? `/builder/${viewerMatric.replaceAll("/", "-")}` : null;

  return (
    <section className="flex flex-col items-center pt-4 text-center sm:pt-10">
      <span className="pill h-7 px-2.5 text-[11px] text-muted-foreground">
        {signedIn && viewerName
          ? `Signed in · ${viewerName.split(" ")[0]}`
          : "ASENS · FUTA Chapter"}
      </span>

      <h1 className="text-gradient mt-3 max-w-full text-balance text-[34px] font-[350] leading-[1.05] tracking-[-0.04em] sm:mt-4 sm:text-[64px] sm:leading-[1.02]">
        Ship your build.
        <br />
        Take your place.
      </h1>

      <p className="mt-3 max-w-[36rem] text-balance text-sm text-muted-foreground sm:mt-4 sm:text-base">
        The community leaderboard for Software Engineering at FUTA. Launch what
        you shipped, then climb as the department backs it.
      </p>

      <form
        action="/"
        method="get"
        className="mt-6 flex w-full max-w-[36rem] items-center gap-2 sm:mt-7"
        role="search"
      >
        <div className="relative min-w-0 flex-1">
          <MagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search a build or builder"
            aria-label="Search builds and builders"
            className="field h-12 pl-11 pr-[3.25rem] sm:pl-12 sm:pr-12"
          />
          <button
            type="submit"
            aria-label="Search builds"
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-foreground text-background transition-transform active:scale-95 sm:hidden"
          >
            <ArrowRight className="h-4 w-4" weight="bold" />
          </button>
        </div>

        <button
          type="submit"
          className="btn-primary hidden h-12 shrink-0 sm:inline-flex"
          aria-label="Search builds"
        >
          <span className="px-5">
            Search
            <ArrowRight className="h-4 w-4" weight="bold" />
          </span>
        </button>

        <Link
          href="/submit"
          aria-label="Submit a build"
          title="Submit a build"
          className="icon-pill hidden h-12 w-12 shrink-0 sm:inline-flex"
        >
          <ArrowUpRight className="h-[18px] w-[18px]" />
        </Link>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <Countdown endDate={endDate} cycleLabel={cycleLabel} variant="inline" />
        <span className="hidden h-3 w-px bg-border sm:block" aria-hidden />
        <Link
          href={profileHref ?? "/builders"}
          className="text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {profileHref ? "My builder profile" : "All builders"}
        </Link>
        <span className="hidden h-3 w-px bg-border sm:block" aria-hidden />
        <span className="text-xs text-muted-foreground">
          {totalBuilds} {totalBuilds === 1 ? "build" : "builds"} live
        </span>
      </div>
    </section>
  );
}
