"use client";

import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface NavUser {
  name: string;
  role: string;
}

interface SiteNavbarProps {
  user: NavUser | null;
}

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/cars", label: "Cars" },
  { href: "/ai-suggestion", label: "AI Concierge" },
  { href: "/about", label: "About" },
];

const DRIVER_LINKS = [
  { href: "/account/bookings", label: "My Bookings" },
  { href: "/account/profile", label: "Profile" },
];

export default function SiteNavbar({ user }: SiteNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = user ? [...PUBLIC_LINKS, ...DRIVER_LINKS] : PUBLIC_LINKS;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const linkClass = (href: string) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive(href)
        ? "bg-muted text-foreground"
        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
    }`;

  const authArea = user ? (
    <>
      {user.role === "Admin" && (
        <Button asChild variant="outline" size="sm">
          <Link href="/admin" onClick={() => setOpen(false)}>
            Dashboard
          </Link>
        </Button>
      )}
      <span className="max-w-[140px] truncate text-sm font-medium">
        {user.name}
      </span>
      <LogoutButton />
    </>
  ) : (
    <>
      <Button asChild size="sm">
        <Link href="/login" onClick={() => setOpen(false)}>
          Sign In
        </Link>
      </Button>
      <Button asChild variant="outline" size="sm">
        <Link href="/register" onClick={() => setOpen(false)}>
          Register
        </Link>
      </Button>
    </>
  );

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          className="font-heading text-xl font-bold tracking-wider text-primary"
          onClick={() => setOpen(false)}
        >
          THE APEX CLUB
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={linkClass(link.href)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {authArea}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="cursor-pointer rounded-md p-2 text-foreground hover:bg-muted"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-b border-border bg-card px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4">
            {authArea}
          </div>
        </div>
      )}
    </header>
  );
}
