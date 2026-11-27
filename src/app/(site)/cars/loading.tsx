export default function CarsLoading() {
  return (
    <div
      className="mx-auto max-w-7xl animate-pulse space-y-8 py-8"
      aria-busy="true"
    >
      <div className="space-y-3">
        <div className="h-10 w-52 rounded bg-muted" />
        <div className="h-4 w-80 max-w-full rounded bg-muted/70" />
      </div>

      <div className="h-11 rounded-xl bg-muted/70" />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-80 rounded-xl bg-muted/60" />
        ))}
      </div>
    </div>
  );
}
