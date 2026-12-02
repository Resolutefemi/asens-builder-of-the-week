"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Archive, House, Plus, User, Users } from "@phosphor-icons/react/ssr";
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
  const profileHref = viewer
    ? `/builder/${viewer.matricNumber.replaceAll("/", "-")}`
    : "/verify";

  const items = [
    { href: "/", label: "Home", icon: House },
    { href: "/builders", label: "Builders", icon: Users },
    { href: "/submit", label: "Submit", icon: Plus, accent: true },
    { href: "/archive", label: "Archive", icon: Archive },
    { href: profileHref, label: viewer ? "Profile" : "Verify", icon: User },
  ];

  return (
    <nav className="dock md:hidden" aria-label="Dock">
      <div className="dock-glass flex max-w-full items-center gap-0.5 overflow-x-auto p-1">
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
                "flex h-10 shrink-0 items-center justify-center gap-1 rounded-full px-2 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              )}
            >
              <Icon className="h-[17px] w-[17px]" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
