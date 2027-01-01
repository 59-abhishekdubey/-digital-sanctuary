import { XMarkIcon } from '@heroicons/react/24/outline';

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-sanctuary-border bg-sanctuary-surface px-4 py-3 text-sm text-sanctuary-text shadow-lg md:bottom-6 no-print"
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded-lg p-1 text-sanctuary-muted hover:bg-sanctuary-elevated hover:text-sanctuary-text"
      >
        <XMarkIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
