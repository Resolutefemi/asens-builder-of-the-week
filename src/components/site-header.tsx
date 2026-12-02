"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "@phosphor-icons/react/ssr";
import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { VerifyModalTrigger } from "./verify-modal";
import { cn } from "@/lib/utils";

type ViewerProp = {
  id: string;
  fullName: string;
  matricNumber: string;
  isAdmin: boolean;
  avatarMediaId: string | null;
} | null;

const NAV_ITEMS = [
  { href: "/builders", label: "Builders" },
  { href: "/leaderboard", label: "Tracks" },
  { href: "/github", label: "GitHub" },
  { href: "/archive", label: "Archive" },
];

export function SiteHeader({ viewer }: { viewer: ViewerProp }) {
  const pathname = usePathname();

  return (
    <header className="relative z-20 flex h-[68px] w-full items-center justify-between gap-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
      <div className="flex min-h-11 shrink-0 items-center gap-1.5 sm:gap-2">
        <Link href="/" className="pill h-11 gap-2 pl-1.5 pr-3.5" aria-label="ASENS FUTA home">
          <LogoMark size={30} />
          <span className="text-[13px] font-medium tracking-tight">ASENS FUTA</span>
          <span className="hidden text-[13px] font-normal text-muted-foreground md:inline">
            Builder of the Week
          </span>
        </Link>

        <nav className="hidden items-center gap-1.5 sm:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("pill h-11 px-4", active && "bg-card border-border-strong")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        {/* On phones the dock already carries Submit, so the header stays quiet. */}
        <Link href="/submit" className="pill hidden h-11 px-4 sm:inline-flex" aria-label="Submit a build">
          <Plus className="h-3.5 w-3.5" weight="bold" />
          <span>Submit</span>
        </Link>
        <ThemeToggle />
        {viewer ? (
          <UserMenu viewer={viewer} />
        ) : (
          <VerifyModalTrigger shortLabel="Verify ID" className="pill h-11 px-4 text-[13px]" />
        )}
      </div>
    </header>
  );
}
