"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "apex-intro-seen";

const CARS = [
  {
    src: "/cars/porsche.png",
    alt: "Porsche",
    delay: 0.3,
    animation: "apex-drive-ltr",
    flip: false,
  },
  {
    src: "/cars/mercedes.png",
    alt: "Mercedes",
    delay: 1.4,
    animation: "apex-drive-rtl",
    flip: true,
  },
] as const;

export default function HomeIntro() {
  const [show, setShow] = useState(false);

  const close = useCallback(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    setShow(false);
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(STORAGE_KEY);
    } catch {}

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (seen || reduceMotion) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow(true);
    const timer = setTimeout(close, 4400);
    return () => clearTimeout(timer);
  }, [close]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center overflow-hidden">
      <h1
        className="absolute top-1/4 text-3xl sm:text-5xl font-extrabold tracking-[0.3em] text-primary text-center px-4"
        style={{ animation: "apex-fade 4.2s ease both" }}
      >
        THE APEX CLUB
      </h1>

      <div className="absolute top-1/2 left-0 right-0 h-px bg-border" />

      {CARS.map((car) => (
        <div
          key={car.alt}
          className="absolute left-0 top-1/2 -translate-y-full w-[60vw] max-w-[540px]"
          style={{
            animation: `${car.animation} 2.4s cubic-bezier(0.65, 0, 0.35, 1) ${car.delay}s both`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={car.src}
            alt={car.alt}
            draggable={false}
            className={`w-full h-auto select-none ${car.flip ? "scale-x-[-1]" : ""}`}
          />
        </div>
      ))}

      <button
        type="button"
        onClick={close}
        className="absolute bottom-8 right-8 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        Skip →
      </button>
    </div>
  );
}
