"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface SectionBounds {
  top: number;
  bottom: number;
}

interface Layout {
  width: number;
  height: number;
  sections: SectionBounds[];
}

const CONTENT_MAX_WIDTH = 1152;
const TURN_PADDING = 64;
const NARROW_BREAKPOINT = 768;
const SEARCH_STEPS = 24;

function buildTrackPath(layout: Layout): string {
  const { width, height, sections } = layout;

  if (width === 0 || height === 0 || sections.length === 0) return "";

  const narrow = width < NARROW_BREAKPOINT;
  const gutter = Math.max(width - CONTENT_MAX_WIDTH, 0) / 2;
  const inset = narrow ? 14 : Math.max(gutter / 2, 20);

  const laneX = (index: number) => {
    if (narrow) return inset;
    return index % 2 === 0 ? width - inset : inset;
  };

  let currentY = 0;
  let d = `M ${laneX(0)} 0`;

  sections.forEach((section, index) => {
    const x = laneX(index);

    if (index === sections.length - 1) {
      d += ` L ${x} ${height}`;
      return;
    }

    const nextX = laneX(index + 1);
    const turnStart = Math.max(currentY, section.bottom - TURN_PADDING);
    const turnEnd = section.bottom + TURN_PADDING;

    d += ` L ${x} ${turnStart} C ${x} ${section.bottom}, ${nextX} ${section.bottom}, ${nextX} ${turnEnd}`;
    currentY = turnEnd;
  });

  return d;
}

export default function TrackJourney({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<SVGPathElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const reduceMotionRef = useRef(false);
  const [layout, setLayout] = useState<Layout | null>(null);

  const pathData = useMemo(
    () => (layout ? buildTrackPath(layout) : ""),
    [layout],
  );

  const narrow = layout ? layout.width < NARROW_BREAKPOINT : false;

  const update = useCallback(() => {
    const container = containerRef.current;
    const progressPath = progressRef.current;
    const car = carRef.current;

    if (!container || !progressPath || !car) return;

    const total = progressPath.getTotalLength();

    if (total === 0) return;

    const rect = container.getBoundingClientRect();
    const viewport = window.innerHeight;
    const span = Math.max(rect.height - viewport * 0.4, 1);
    const rawProgress = (viewport * 0.6 - rect.top) / span;
    const progress = reduceMotionRef.current
      ? 1
      : Math.min(1, Math.max(0, rawProgress));
    const targetY = progress * rect.height;

    let low = 0;
    let high = total;

    for (let step = 0; step < SEARCH_STEPS; step += 1) {
      const middle = (low + high) / 2;

      if (progressPath.getPointAtLength(middle).y < targetY) {
        low = middle;
      } else {
        high = middle;
      }
    }

    const distance = progress >= 1 ? total : high;

    progressPath.style.strokeDasharray = `${total}`;
    progressPath.style.strokeDashoffset = `${total - distance}`;

    const point = progressPath.getPointAtLength(distance);
    const ahead = progressPath.getPointAtLength(Math.min(total, distance + 2));
    const behind = progressPath.getPointAtLength(Math.max(0, distance - 2));
    const angle =
      (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;

    car.setAttribute(
      "transform",
      `translate(${point.x} ${point.y}) rotate(${angle})`,
    );
    car.style.opacity = reduceMotionRef.current ? "0" : "1";
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;

    if (!container || !content) return;

    const measure = () => {
      const sections: SectionBounds[] = [];

      Array.from(content.children).forEach((child) => {
        const element = child as HTMLElement;

        if (element.offsetHeight === 0) return;

        sections.push({
          top: element.offsetTop,
          bottom: element.offsetTop + element.offsetHeight,
        });
      });

      setLayout({
        width: container.clientWidth,
        height: container.clientHeight,
        sections,
      });
    };

    const observer = new ResizeObserver(measure);

    observer.observe(container);
    observer.observe(content);
    Array.from(content.children).forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let frame = 0;

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [update]);

  useEffect(() => {
    update();
  }, [pathData, update]);

  return (
    <div ref={containerRef} className="relative -mx-6 -mb-6 mt-6">
      {layout && pathData && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-0"
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
        >
          <path
            d={pathData}
            fill="none"
            strokeWidth={narrow ? 12 : 30}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.75}
            style={{ stroke: "var(--muted)" }}
          />
          <path
            d={pathData}
            fill="none"
            strokeWidth={2}
            strokeDasharray="10 14"
            opacity={0.45}
            style={{ stroke: "var(--muted-foreground)" }}
          />
          <path
            ref={progressRef}
            d={pathData}
            fill="none"
            strokeWidth={narrow ? 3 : 4}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              stroke: "var(--brand)",
              filter: "drop-shadow(0 0 6px var(--brand))",
            }}
          />
          <g ref={carRef}>
            <rect
              x={-12}
              y={-6}
              width={24}
              height={12}
              rx={5}
              style={{ fill: "var(--brand)" }}
            />
            <rect
              x={0}
              y={-4}
              width={7}
              height={8}
              rx={2}
              fill="#0a0a0a"
              opacity={0.85}
            />
            <rect x={-12} y={-1} width={24} height={2} fill="#ffffff" opacity={0.7} />
          </g>
        </svg>
      )}

      <div ref={contentRef} className="relative z-10">
        {children}
      </div>
    </div>
  );
}