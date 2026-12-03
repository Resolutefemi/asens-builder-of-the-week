"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  GithubLogo,
  House,
  Plus,
  Trophy,
  User,
  Users,
} from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

type ViewerProp = {
  id: string;
  fullName: string;
  matricNumber: string;
  isAdmin: boolean;
  avatarMediaId: string | null;
} | null;

export function MobileDock({ viewer }: { viewer: ViewerProp }) {
  const pathname = usePathname();
  const profileHref = viewer ? `/builder/${viewer.id}` : "/verify";

  const items = [
    { href: "/", label: "Home", icon: House },
    { href: "/builders", label: "Builders", icon: Users },
    { href: "/leaderboard", label: "Tracks", icon: Trophy },
    { href: "/submit", label: "Submit", icon: Plus, accent: true },
    { href: "/github", label: "GitHub", icon: GithubLogo },
    { href: "/archive", label: "Archive", icon: Archive },
    { href: profileHref, label: viewer ? "Profile" : "Verify", icon: User },
  ];

  return (
    <nav className="dock md:hidden" aria-label="Dock">
      <div className="dock-glass flex items-center gap-0.5 p-1.5">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          if (item.accent) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label="Submit a project"
                className="mx-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform active:scale-95"
              >
                <Icon className="h-[18px] w-[18px]" weight="bold" />
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
                active
                  ? "bg-foreground/[0.09] text-foreground"
                  : "text-muted-foreground active:bg-foreground/[0.06]"
              )}
            >
              <Icon className="h-[18px] w-[18px]" weight={active ? "fill" : "regular"} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
