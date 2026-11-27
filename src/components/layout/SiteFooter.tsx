import { MAPS_URL, SITE, getWhatsAppUrl } from "@/lib/site";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";

interface SiteFooterProps {
  isLoggedIn: boolean;
}

const EXPLORE_LINKS = [
  { href: "/cars", label: "Cars" },
  { href: "/ai-suggestion", label: "AI Concierge" },
  { href: "/about", label: "About" },
];

const MEMBER_LINKS = [
  { href: "/account/bookings", label: "My Bookings" },
  { href: "/account/profile", label: "Profile" },
];

const GUEST_LINKS = [
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create an account" },
];

const linkClass = "text-sm text-muted-foreground transition-colors hover:text-foreground";

export default function SiteFooter({ isLoggedIn }: SiteFooterProps) {
  const accountLinks = isLoggedIn ? MEMBER_LINKS : GUEST_LINKS;

  return (
    <footer className="border-t border-border bg-card">
      <div className="apex-checker" aria-hidden="true" />

      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-12">
        <div className="space-y-4 md:col-span-4">
          <Link
            href="/"
            className="text-xl font-bold tracking-wider text-primary"
          >
            THE APEX CLUB
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Private track-day sessions. One car, one hour, the whole circuit to
            yourself.
          </p>
          <a
            href={getWhatsAppUrl("Hello The Apex Club, I have a question.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-black transition-opacity hover:opacity-90"
          >
            <MessageCircle className="size-4" />
            Chat on WhatsApp
          </a>
        </div>

        <nav aria-label="Explore" className="space-y-4 md:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
            Explore
          </h3>
          <ul className="space-y-2.5">
            {EXPLORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Account" className="space-y-4 md:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
            Account
          </h3>
          <ul className="space-y-2.5">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-4 md:col-span-4">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
            Contact
          </h3>
          <ul className="space-y-3 text-sm">
            <li>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 text-muted-foreground transition-colors hover:text-foreground"
              >
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-brand" />
                <span>WhatsApp: {SITE.whatsappDisplay}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${SITE.email}`}
                className="flex items-start gap-3 break-all text-muted-foreground transition-colors hover:text-foreground"
              >
                <Mail className="mt-0.5 size-4 shrink-0 text-brand" />
                <span>{SITE.email}</span>
              </a>
            </li>
            <li>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 text-muted-foreground transition-colors hover:text-foreground"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                <span>
                  {SITE.addressLines[0]}
                  <br />
                  {SITE.addressLines[1]}
                </span>
              </a>
            </li>
            <li className="flex items-start gap-3 text-muted-foreground">
              <Clock className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>{SITE.hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} The Apex Club. All rights reserved.</p>
          <p>Made for drivers, in El Obour, Egypt.</p>
        </div>
      </div>
    </footer>
  );
}