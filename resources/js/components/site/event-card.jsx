import { Link } from "@inertiajs/react";

export default function EventCard({ event }) {
  return (
    <Link href={`/events/${event.slug}`} className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:shadow-theme-lg dark:border-gray-800 dark:bg-white/3">
      <div className="aspect-[4/5] overflow-hidden bg-gray-100 dark:bg-white/5">
        {event.poster && <img src={event.poster} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" />}
      </div>
      <div className="space-y-1 p-4">
        <p className="text-sm font-medium text-brand-500">{event.starts}</p>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{event.title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{event.venue}</p>
        {event.from !== null && (
          <p className="pt-1 text-sm font-semibold text-gray-900 dark:text-white">
            {event.from === 0 ? "Free" : `From KES ${event.from.toLocaleString()}`}
          </p>
        )}
      </div>
    </Link>
  );
}
