export default function AccountLoading() {
  return (
    <div className="animate-pulse space-y-8" aria-busy="true">
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-20 rounded-xl bg-muted/60" />
        ))}
      </div>
      <div className="space-y-3">
        <div className="h-6 w-48 rounded bg-muted" />
        <div className="h-28 rounded-xl bg-muted/60" />
        <div className="h-28 rounded-xl bg-muted/60" />
      </div>
    </div>
  );
}
