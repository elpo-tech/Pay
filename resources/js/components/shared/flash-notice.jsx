import { usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";

// Shows the one-time message Laravel sends after an action
// (for example "Registration successful"). It hides itself after 7 seconds.
export default function FlashNotice() {
  const notice = usePage().props.notice;
  const message = notice?.success || notice?.error || null;
  const isError = Boolean(notice?.error) && !notice?.success;

  // Remember which message the person already closed.
  const [dismissed, setDismissed] = useState(null);

 useEffect(() => {
  setDismissed(null);
  if (!message) return;
  const timer = setTimeout(() => setDismissed(message), 7000);
  return () => clearTimeout(timer);
}, [notice]);

  if (!message || dismissed === message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-e-4 top-20 z-99999 w-[calc(100%-2rem)] max-w-sm"
    >
      <div
        className={
          isError
            ? "flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 shadow-theme-lg dark:border-red-500/30 dark:bg-gray-900"
            : "flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 shadow-theme-lg dark:border-green-500/30 dark:bg-gray-900"
        }
      >
        <span
          className={
            isError
              ? "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-red-500 text-white"
              : "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-green-500 text-white"
          }
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-3.5"
            aria-hidden="true"
          >
            {isError ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="m5 12 4.5 4.5L19 7" />}
          </svg>
        </span>
        <p
          className={
            isError
              ? "flex-1 text-sm font-medium text-red-700 dark:text-red-400"
              : "flex-1 text-sm font-medium text-green-700 dark:text-green-400"
          }
        >
          {message}
        </p>
        <button
          type="button"
          onClick={() => setDismissed(message)}
          aria-label="Close message"
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
