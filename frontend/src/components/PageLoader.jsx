export default function PageLoader({ label = "Loading your space…" }) {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <div className="text-center">
        <span className="mx-auto mb-3 block h-9 w-9 animate-spin rounded-full border-4 border-forest/15 border-t-forest" />
        <span className="text-sm font-semibold text-muted">{label}</span>
      </div>
    </div>
  );
}
