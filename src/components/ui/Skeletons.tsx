export function FleetSkeleton() {
  return (
    <div className="p-6 bg-card border border-border rounded-xl space-y-4 animate-pulse">
      <div className="h-6 w-36 rounded bg-muted" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="h-32 rounded-xl bg-muted/70" />
        <div className="h-32 rounded-xl bg-muted/70" />
        <div className="h-32 rounded-xl bg-muted/70" />
      </div>
    </div>
  );
}

export function BookingsTableSkeleton() {
  return (
    <div className="w-full p-6 bg-card border border-border rounded-xl shadow-sm space-y-4 animate-pulse">
      <div className="h-6 w-48 rounded-lg bg-muted" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 h-10 rounded-xl bg-muted" />
        <div className="md:col-span-4 h-10 rounded-xl bg-muted" />
        <div className="md:col-span-3 h-10 rounded-xl bg-muted" />
      </div>
      <div className="h-[360px] w-full rounded-xl bg-muted/70" />
    </div>
  );
}
