"use client";

import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/layout/ThemeToggle";
import {
  CalendarCheck2,
  CalendarOff,
  CarFront,
  House,
  LayoutDashboard,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/cars", label: "Manage Cars", icon: CarFront },
  { href: "/admin/bookings", label: "Bookings Control", icon: CalendarCheck2 },
  { href: "/admin/calendar", label: "Blocked Dates", icon: CalendarOff },
];

interface SidebarContentProps {
  userLabel: string;
  pathname: string;
  onNavigate?: () => void;
}

function SidebarContent({
  userLabel,
  pathname,
  onNavigate,
}: SidebarContentProps) {
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-6">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="block font-heading text-xl font-bold text-primary"
        >
          Apex Admin
        </Link>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 font-medium transition-colors ${
                isActive(href)
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="border-t border-border pt-4">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <House className="size-4" />
            <span>Back to site</span>
          </Link>
        </div>
      </div>

      <div className="space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs text-muted-foreground">{userLabel}</p>
          <ThemeToggle />
        </div>
        <LogoutButton />
      </div>
    </div>
  );
}

interface AdminSidebarProps {
  userLabel: string;
}

export default function AdminSidebar({ userLabel }: AdminSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <aside className="hidden overflow-y-auto border-r border-border bg-card p-6 md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col">
        <SidebarContent userLabel={userLabel} pathname={pathname} />
      </aside>

      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-card px-4 md:hidden">
        <Link href="/admin" className="font-heading font-bold text-primary">
          Apex Admin
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="cursor-pointer rounded-md p-2 hover:bg-muted"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="absolute inset-0 bg-black/60"
          />
          <aside className="relative h-full w-72 max-w-[85vw] overflow-y-auto border-r border-border bg-card p-6">
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="absolute right-3 top-3 cursor-pointer rounded-md p-2 hover:bg-muted"
            >
              <X className="size-5" />
            </button>
            <SidebarContent
              userLabel={userLabel}
              pathname={pathname}
              onNavigate={close}
            />
          </aside>
        </div>
      )}
    </>
  );
}
