export default function SiteLoading() {
  return (
    <div
      className="mx-auto max-w-5xl animate-pulse space-y-6 py-10"
      aria-busy="true"
    >
      <div className="h-10 w-64 rounded-lg bg-muted" />
      <div className="h-4 w-96 max-w-full rounded bg-muted/70" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-44 rounded-xl bg-muted/60" />
        ))}
      </div>
    </div>
  );
}
