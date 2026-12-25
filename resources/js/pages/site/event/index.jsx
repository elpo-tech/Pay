import SiteLayout from "@/components/site/layout";
import { Head } from "@inertiajs/react";
import { useState } from "react";

const stepper = "size-9 rounded-full border border-gray-300 text-lg disabled:opacity-30 dark:border-gray-700";
const money = (cents) => `KES ${(cents / 100).toLocaleString()}`;

export default function EventPage({ event }) {
  const [cart, setCart] = useState({});
  const add = (id, step) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + step }));

  // The server will recalculate these at checkout.
  const total = event.types.reduce((sum, type) => {
    const cents = Math.round(type.price * 100);
    const fee = event.feeMode === "pass" ? Math.round(cents * 0.05) : 0;
    return sum + (cart[type.id] ?? 0) * (cents + fee);
  }, 0);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto grid max-w-(--breakpoint-xl) gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[380px_1fr]">
      <Head title={event.title}>
        {event.linkOnly && <meta name="robots" content="noindex" />}
      </Head>

      <div>
        {event.poster && <img src={event.poster} alt={`${event.title} poster`} className="aspect-[4/5] w-full rounded-2xl object-cover" />}
      </div>

      <div className="space-y-8">
        <header className="space-y-2">
          <p className="font-medium text-brand-500">{event.category}</p>
          <h1 className="text-heading-six font-semibold text-gray-900 dark:text-white">{event.title}</h1>
          <p>{event.starts}{event.ends && ` to ${event.ends}`}</p>
          <p>{[event.venue, event.address].filter(Boolean).join(", ")}</p>
          <p className="text-sm text-gray-500">By {event.organizer}</p>
        </header>

        <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
          <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">Tickets</h2>
          {!event.onSale && <p className="mb-2 text-sm text-orange-500">Sales are not open for this event.</p>}

          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {event.types.map((type) => (
              <div key={type.id} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{type.name}</p>
                  <p className="text-sm">{type.price ? `KES ${type.price.toLocaleString()}` : "Free"}</p>
                  <p className="text-sm text-gray-500">
                    {[type.admits > 1 && `Admits ${type.admits}`, type.benefits].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {type.max === 0 ? (
                  <span className="text-sm font-medium text-red-500">Sold out</span>
                ) : event.onSale && (
                  <div className="flex items-center gap-3">
                    <button type="button" className={stepper} disabled={!cart[type.id]} onClick={() => add(type.id, -1)} aria-label={`Fewer ${type.name}`}>−</button>
                    <span className="w-5 text-center">{cart[type.id] ?? 0}</span>
                    <button type="button" className={stepper} disabled={(cart[type.id] ?? 0) >= type.max} onClick={() => add(type.id, 1)} aria-label={`More ${type.name}`}>+</button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {count > 0 && (
            <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
              <p className="mb-3 flex justify-between font-semibold text-gray-900 dark:text-white">
                <span>{count} {count === 1 ? "ticket" : "tickets"}</span>
                <span>{total ? money(total) : "Free"}</span>
              </p>
              <button type="button" disabled className="h-12 w-full rounded-[10px] bg-brand-500 font-medium text-white opacity-60">
                Checkout coming soon
              </button>
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">About this event</h2>
          <p className="whitespace-pre-line">{event.description}</p>
        </section>
      </div>
    </div>
  );
}

EventPage.layout = (page) => <SiteLayout>{page}</SiteLayout>;
