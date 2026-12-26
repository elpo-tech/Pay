import EventCard from "@/components/site/event-card";
import SiteLayout from "@/components/site/layout";
import { Head, Link, router } from "@inertiajs/react";
import { useState } from "react";

const control = "h-12 rounded-[10px] border border-gray-300 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white";

export default function Events({ events, filters, categories }) {
  const [search, setSearch] = useState(filters.search);

  const apply = (changes) =>
    router.get("/events", { search, category: filters.category, ...changes }, { preserveState: true });
 
  return (
    <div className="mx-auto max-w-(--breakpoint-xl) px-4 py-12 sm:px-6">
      <Head title="Events" />
      <h1 className="text-heading-six font-semibold text-gray-900 dark:text-white">All events</h1>

      <form className="my-8 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); apply(); }}>
        <input className={`${control} flex-1`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by event or venue" aria-label="Search events" />
        <select className={`${control} w-48`} value={filters.category} onChange={(e) => apply({ category: e.target.value })} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="h-12 rounded-[10px] bg-brand-500 px-6 text-sm font-medium text-white">Search</button>
      </form>

      {events.data.length === 0 ? (
        <p className="py-16 text-center text-gray-500">No events found.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {events.data.map((event) => <EventCard key={event.slug} event={event} />)}
        </div>
      )}

      {events.last_page > 1 && (
        <div className="mt-8 flex justify-center gap-6 text-sm font-medium text-brand-500">
          {events.prev_page_url && <Link href={events.prev_page_url}>Previous</Link>}
          {events.next_page_url && <Link href={events.next_page_url}>Next</Link>}
        </div>
      )}
    </div>
  );
}

Events.layout = (page) => <SiteLayout>{page}</SiteLayout>;
