/**
 * Dashboard empty state shown when no candidates are registered.
 */
export function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <p className="text-lg font-semibold text-ink">No candidates yet</p>
      <p className="mt-2 text-sm text-slate-500">Create the first candidate profile to start tracking applicants.</p>
    </div>
  );
}
