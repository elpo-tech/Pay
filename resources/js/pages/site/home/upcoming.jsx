import EventCard from "@/components/site/event-card";
import { Link } from "@inertiajs/react";

export default function Upcoming({ events = [] }) {
  if (!events.length) return null;

  return (
    <section className="py-16 lg:py-20">
      <div className="mx-auto max-w-(--breakpoint-xl) px-4 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-heading-six font-semibold text-gray-900 dark:text-white">Upcoming events</h2>
          <Link href="/events" className="text-sm font-semibold text-brand-500">View all →</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => <EventCard key={event.slug} event={event} />)}
        </div>
      </div>
    </section>
  );
}
