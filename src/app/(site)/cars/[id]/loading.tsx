export default function CarDetailsLoading() {
  return (
    <div
      className="mx-auto max-w-7xl animate-pulse space-y-6 py-8"
      aria-busy="true"
    >
      <div className="h-4 w-24 rounded bg-muted/70" />
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-3">
          <div className="aspect-[16/10] w-full rounded-xl bg-muted/60" />
          <div className="grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="aspect-[4/3] rounded-lg bg-muted/60" />
            ))}
          </div>
        </div>
        <div className="space-y-6 lg:col-span-2">
          <div className="h-6 w-24 rounded-full bg-muted/70" />
          <div className="h-10 w-56 rounded-lg bg-muted" />
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-16 rounded-xl bg-muted/60" />
            ))}
          </div>
          <div className="h-44 rounded-xl bg-muted/60" />
        </div>
      </div>
    </div>
  );
}
