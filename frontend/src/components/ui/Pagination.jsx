import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-6">
      <button
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink disabled:opacity-40"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="px-2 text-sm text-muted">
        Page {page} of {totalPages}
      </span>
      <button
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink disabled:opacity-40"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
