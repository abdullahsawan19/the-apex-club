import type { ReactNode } from "react";

interface SectionShellProps {
  children: ReactNode;
  compact?: boolean;
  id?: string;
}

export default function SectionShell({
  children,
  compact = false,
  id,
}: SectionShellProps) {
  return (
    <section id={id} className={compact ? "py-12 md:py-16" : "py-16 md:py-24"}>
      <div className="mx-auto max-w-6xl pl-10 pr-4 md:px-12">{children}</div>
    </section>
  );
}
