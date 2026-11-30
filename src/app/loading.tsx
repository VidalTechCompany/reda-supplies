export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-reda-soft border-t-reda-growth" />
        <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Loading Reda Supplies
        </span>
      </div>
    </div>
  );
}