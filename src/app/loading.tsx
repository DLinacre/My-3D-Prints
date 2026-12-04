export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading page">
      <div className="h-9 w-64 max-w-full rounded-lg bg-elevated animate-pulse" />
      <div className="h-5 w-96 max-w-full rounded-lg bg-elevated animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
        <div className="card h-64 animate-pulse bg-surface" />
        <div className="card h-64 animate-pulse bg-surface" />
      </div>
      <p className="text-muted font-semibold">Loading…</p>
    </div>
  );
}
