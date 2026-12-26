import SiteLayout from "@/components/site/layout";
import { Head, Link } from "@inertiajs/react";

export default function Contests({ contests }) {
  return (
    <div className="mx-auto max-w-(--breakpoint-xl) px-4 py-12 sm:px-6">
      <Head title="Voting" />
      <h1 className="mb-8 text-heading-six font-semibold text-gray-900 dark:text-white">Vote now</h1>
      {contests.data.length === 0 && <p className="py-16 text-center text-gray-500">No contests are open right now.</p>}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {contests.data.map((c) => (
          <Link key={c.slug} href={`/contests/${c.slug}`} className="overflow-hidden rounded-2xl border border-gray-200 transition hover:shadow-theme-lg dark:border-gray-800">
            <div className="aspect-video bg-gray-100 dark:bg-white/5">
              {c.banner && <img src={c.banner} alt="" className="size-full object-cover" />}
            </div>
            <div className="space-y-1 p-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{c.title}</h2>
              <p className="text-sm text-gray-500">Closes {c.closes}</p>
              <p className="text-sm font-semibold text-brand-500">{c.price ? `KES ${c.price} a vote` : "Free to vote"}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex justify-center gap-6 text-sm font-medium text-brand-500">
        {contests.prev_page_url && <Link href={contests.prev_page_url}>Previous</Link>}
        {contests.next_page_url && <Link href={contests.next_page_url}>Next</Link>}
      </div>
    </div>
  );
}

Contests.layout = (page) => <SiteLayout>{page}</SiteLayout>;
