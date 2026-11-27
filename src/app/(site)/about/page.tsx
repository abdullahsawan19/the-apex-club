import { Button } from "@/components/ui/button";
import { DEFAULT_SESSION_SLOTS } from "@/lib/schedule";
import { MAPS_URL, SITE, getWhatsAppUrl } from "@/lib/site";
import { TRACK } from "@/lib/track";
import {
  CalendarCheck2,
  CarFront,
  Clock,
  CreditCard,
  Flag,
  Gauge,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "The Apex Club is a private circuit in El Obour, Egypt where drivers book exclusive one-hour sessions in classic, sports and supercars.",
  robots: { index: true, follow: true },
};

const STATS = [
  { value: String(DEFAULT_SESSION_SLOTS.length), label: "Sessions every day" },
  { value: `${TRACK.lengthKm} km`, label: "Private circuit" },
  { value: "1", label: "Car on track at a time" },
  { value: "60 min", label: "Per session" },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Exclusive by design",
    text: "Every hour belongs to a single driver. No sharing, no queues, no traffic.",
  },
  {
    icon: CarFront,
    title: "A curated garage",
    text: "Classic, sports and supercars, prepared and checked before each session.",
  },
  {
    icon: Gauge,
    title: "Built for real driving",
    text: "A full circuit, not a parking lot. Learn the racing line at your own pace.",
  },
  {
    icon: Sparkles,
    title: "Smart from start to finish",
    text: "An AI concierge helps you choose a car, and an AI coach rates your lap afterwards.",
  },
];

const STEPS = [
  {
    icon: CarFront,
    title: "Choose your car",
    text: "Browse the fleet or ask the AI concierge which car fits your experience.",
  },
  {
    icon: CalendarCheck2,
    title: "Pick a day and an hour",
    text: "Only the free slots are shown. Your slot is held while you pay.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Checkout runs on Stripe. A confirmation email arrives as soon as the payment clears.",
  },
  {
    icon: Flag,
    title: "Drive",
    text: "Arrive, take the track, then log your lap time in My Bookings for coaching tips.",
  },
];

const FLEET = [
  {
    name: "Classic",
    text: "Analogue cars with character: lighter, rawer and more demanding. Great for drivers who love feeling the road.",
  },
  {
    name: "Sports",
    text: "Fast, balanced and approachable. The best starting point for most drivers.",
  },
  {
    name: "Supercar",
    text: "The most powerful cars in the garage, for drivers who want the biggest thrill.",
  },
];

const BOOKING_POINTS = [
  "Browse the whole site without an account. You only need one to book.",
  "Each session lasts one hour and is private: only your car is on the track.",
  "All session times are in Cairo time.",
  "An unpaid booking is held for about 30 minutes and then released automatically.",
  "To change or cancel a booking, message us on WhatsApp or email. If we cancel a paid booking, you are refunded automatically.",
  "Please arrive 15 minutes before your session starts.",
];

const FAQS = [
  {
    question: "Do I need an account to book?",
    answer:
      "You can browse the cars, the circuit and the AI concierge freely. To book a session you need an account, and you will return to the same page right after signing in.",
  },
  {
    question: "Which car should a beginner choose?",
    answer:
      "Tell the AI concierge about your experience and what you enjoy, and it will suggest cars from our fleet. You can also set your experience level in your profile.",
  },
  {
    question: "What happens if I do not finish paying?",
    answer:
      "Your time slot is held for about 30 minutes while you pay. If the payment is not completed, the slot is released so someone else can book it.",
  },
  {
    question: "Can I change or cancel my booking?",
    answer: `Contact us on WhatsApp (${SITE.whatsappDisplay}) or at ${SITE.email}. If we cancel a booking you have paid for, the payment is refunded automatically.`,
  },
  {
    question: "What is the AI Lap Coach?",
    answer:
      "After a completed session, enter your lap time in My Bookings. You get an estimated driver level based on your average speed for that kind of car, plus tips for the car you drove. It is a guide, not a professional assessment.",
  },
  {
    question: "Where are you located?",
    answer: `${SITE.addressLines.join(", ")}. ${SITE.hours}.`,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-20 py-10">
      <header className="space-y-5">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand">
          About us
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Where driving becomes the whole point
        </h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          {SITE.name} is a private track-day club in El Obour. We built it for
          people who love cars and want a safe, exclusive place to drive them
          properly: one car, one hour, and the whole circuit to yourself.
        </p>
      </header>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-card p-6 text-center"
          >
            <dd className="text-3xl font-extrabold text-brand">{stat.value}</dd>
            <dt className="mt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {stat.label}
            </dt>
          </div>
        ))}
      </dl>

      <section className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl font-extrabold tracking-tight">
            What we stand for
          </h2>
          <p className="text-muted-foreground">
            Public roads are for getting somewhere. Our track is for the drive
            itself.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;

            return (
              <div
                key={pillar.title}
                className="flex gap-4 rounded-xl border border-border bg-card p-6"
              >
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold">{pillar.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {pillar.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-8">
        <h2 className="text-3xl font-extrabold tracking-tight">
          How a session works
        </h2>

        <ol className="grid gap-4 md:grid-cols-2">
          {STEPS.map((step, index) => {
            const Icon = step.icon;

            return (
              <li
                key={step.title}
                className="flex gap-4 rounded-xl border border-border bg-card p-6"
              >
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {step.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl font-extrabold tracking-tight">
              The fleet
            </h2>
            <p className="text-muted-foreground">
              Three categories, so there is a car for every kind of driver.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/cars">See all cars</Link>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {FLEET.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-border bg-card p-6"
            >
              <h3 className="text-lg font-bold text-brand">{item.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-extrabold tracking-tight">
          Booking and payment
        </h2>
        <ul className="space-y-3 rounded-xl border border-border bg-card p-6">
          {BOOKING_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-3 text-sm">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
              <span className="text-muted-foreground">{point}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-extrabold tracking-tight">
          Frequently asked questions
        </h2>

        <div className="divide-y divide-border rounded-xl border border-border bg-card">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="text-xl text-brand transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-extrabold tracking-tight">Get in touch</h2>

        <div className="grid gap-6 rounded-2xl border border-border bg-card p-6 md:grid-cols-2 md:p-8">
          <ul className="space-y-5 text-sm">
            <li className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 size-5 shrink-0 text-brand" />
              <div>
                <p className="font-semibold">WhatsApp</p>
                <a
                  href={getWhatsAppUrl("Hello The Apex Club, I have a question.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground hover:underline"
                >
                  {SITE.whatsappDisplay}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 size-5 shrink-0 text-brand" />
              <div>
                <p className="font-semibold">Email</p>
                <a
                  href={`mailto:${SITE.email}`}
                  className="break-all text-muted-foreground hover:text-foreground hover:underline"
                >
                  {SITE.email}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-brand" />
              <div>
                <p className="font-semibold">Address</p>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground hover:underline"
                >
                  {SITE.addressLines.join(", ")}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-brand" />
              <div>
                <p className="font-semibold">Opening hours</p>
                <p className="text-muted-foreground">{SITE.hours}</p>
              </div>
            </li>
          </ul>

          <div className="flex flex-col justify-center gap-4 rounded-xl bg-muted/40 p-6 text-center">
            <h3 className="text-xl font-bold">Ready for your lap?</h3>
            <p className="text-sm text-muted-foreground">
              Pick a car and book your hour on the track in a couple of
              minutes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href="/cars">Book a session</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/ai-suggestion">Ask the AI concierge</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}