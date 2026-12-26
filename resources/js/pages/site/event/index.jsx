import ShareLink from "@/components/shared/share-link";
import SiteLayout from "@/components/site/layout";
import { Head, useForm } from "@inertiajs/react";
import { useState } from "react";

const stepper =
    "size-9 rounded-full border border-gray-300 text-lg disabled:opacity-30 dark:border-gray-700";
const input =
    "h-11 w-full rounded-[10px] border border-gray-300 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white";
const money = (cents) => `KES ${(cents / 100).toLocaleString()}`;

export default function EventPage({ event }) {
    const [cart, setCart] = useState({});
    const add = (id, step) =>
        setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + step }));
    const form = useForm({ name: "", phone: "", email: "" });
    const days = event.days ?? [];
    const [dayId, setDayId] = useState(null);
    const day = days.find((d) => d.id === dayId);
    const chooseDay = (id) => {
        setDayId(id);
        setCart({});
    };

    const checkout = (e) => {
        e.preventDefault();
        const items = Object.entries(cart)
            .filter(([, qty]) => qty > 0)
            .map(([id, qty]) => ({ id: Number(id), qty }));
        form.transform((data) => ({ ...data, items, day_id: dayId }));
        form.post(`/events/${event.slug}/checkout`, { preserveScroll: true });
    };

    // The server will recalculate these at checkout.
    const total = event.types.reduce((sum, type) => {
        const cents = Math.round(type.price * 100);
        const fee = event.feeMode === "pass" ? Math.round(cents * 0.05) : 0;
        return sum + (cart[type.id] ?? 0) * (cents + fee);
    }, 0);
    const count = Object.values(cart).reduce((a, b) => a + b, 0);
    const dayFull = day ? count >= day.left : false;

    return (
        <div className="mx-auto grid max-w-(--breakpoint-xl) gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[380px_1fr]">
            <Head title={event.title}>
                {event.linkOnly && <meta name="robots" content="noindex" />}
            </Head>

            <div>
                {event.poster && (
                    <img
                        src={event.poster}
                        alt={`${event.title} poster`}
                        className="aspect-[4/5] w-full rounded-2xl object-cover"
                    />
                )}
            </div>

            <div className="space-y-8">
                <header className="space-y-2">
                    <p className="font-medium text-brand-500">
                        {event.category}
                    </p>
                    <h1 className="text-heading-six font-semibold text-gray-900 dark:text-white">
                        {event.title}
                    </h1>
                    <p>
                        {event.starts}
                        {event.ends && ` to ${event.ends}`}
                    </p>
                    <p>
                        {[event.venue, event.address]
                            .filter(Boolean)
                            .join(", ")}
                    </p>

                    {!event.linkOnly && typeof window !== "undefined" && (
                        <ShareLink
                            link={`${window.location.origin}/events/${event.slug}`}
                            title={event.title}
                        />
                    )}
                </header>

                <section className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
                    <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                        Tickets
                    </h2>
                    {!event.onSale && (
                        <p className="mb-2 text-sm text-orange-500">
                            Sales are not open for this event.
                        </p>
                    )}

                    {days.length > 0 && (
                        <div className="mb-3">
                            <p className="mb-2 text-sm font-medium">
                                Choose your day
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {days.map((d) => (
                                    <button
                                        key={d.id}
                                        type="button"
                                        disabled={d.left === 0 || d.past}
                                        onClick={() => chooseDay(d.id)}
                                        className={`rounded-xl border px-4 py-2 text-left text-sm disabled:opacity-50 ${dayId === d.id ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-gray-200 dark:border-gray-800"}`}
                                    >
                                        <span className="block font-semibold text-gray-900 dark:text-white">
                                            {d.label}
                                        </span>
                                        <span
                                            className={
                                                d.left === 0
                                                    ? "text-red-500"
                                                    : "text-gray-500"
                                            }
                                        >
                                            {d.past
                                                ? "Passed"
                                                : d.left === 0
                                                  ? "Sold out"
                                                  : `${d.left} left`}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="divide-y divide-gray-200 dark:divide-gray-800">
                        {event.types.map((type) => (
                            <div
                                key={type.id}
                                className="flex items-center justify-between gap-4 py-4"
                            >
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">
                                        {type.name}
                                    </p>
                                    <p className="text-sm">
                                        {type.price
                                            ? `KES ${type.price.toLocaleString()}`
                                            : "Free"}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        {[
                                            type.admits > 1 &&
                                                `Admits ${type.admits}`,
                                            type.benefits,
                                        ]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                </div>
                                {type.max === 0 ? (
                                    <span className="text-sm font-medium text-red-500">
                                        Sold out
                                    </span>
                                ) : (
                                    event.onSale &&
                                    (days.length === 0 || day) && (
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                className={stepper}
                                                disabled={!cart[type.id]}
                                                onClick={() => add(type.id, -1)}
                                                aria-label={`Fewer ${type.name}`}
                                            >
                                                −
                                            </button>
                                            <span className="w-5 text-center">
                                                {cart[type.id] ?? 0}
                                            </span>
                                            <button
                                                type="button"
                                                className={stepper}
                                                disabled={
                                                    (cart[type.id] ?? 0) >=
                                                        type.max || dayFull
                                                }
                                                onClick={() => add(type.id, 1)}
                                                aria-label={`More ${type.name}`}
                                            >
                                                +
                                            </button>
                                        </div>
                                    )
                                )}
                            </div>
                        ))}
                    </div>

                    {count > 0 && (
                        <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
                            <p className="mb-3 flex justify-between font-semibold text-gray-900 dark:text-white">
                                <span>
                                    {count} {count === 1 ? "ticket" : "tickets"}
                                </span>
                                <span>{total ? money(total) : "Free"}</span>
                            </p>
                            <form onSubmit={checkout} className="space-y-3">
                                {[
                                    ["name", "text", "Full name"],
                                    [
                                        "phone",
                                        "tel",
                                        "Phone number, e.g. 0712 345 678",
                                    ],
                                    [
                                        "email",
                                        "email",
                                        "Email (optional, to receive your ticket)",
                                    ],
                                ].map(([name, type, label]) => (
                                    <div key={name}>
                                        <input
                                            className={input}
                                            type={type}
                                            placeholder={label}
                                            aria-label={label}
                                            value={form.data[name]}
                                            onChange={(e) =>
                                                form.setData(
                                                    name,
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        {form.errors[name] && (
                                            <p className="mt-1 text-sm text-red-500">
                                                {form.errors[name]}
                                            </p>
                                        )}
                                    </div>
                                ))}
                                {form.errors.items && (
                                    <p className="text-sm text-red-500">
                                        {form.errors.items}
                                    </p>
                                )}
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="h-12 w-full rounded-[10px] bg-brand-500 font-medium text-white disabled:opacity-60"
                                >
                                    {form.processing
                                        ? "Please wait…"
                                        : total
                                          ? `Pay ${money(Math.ceil(total / 100) * 100)} with M-Pesa`
                                          : "Get free tickets"}
                                </button>
                            </form>
                        </div>
                    )}
                </section>

                {event.map && (
                    <section className="space-y-3">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Getting there
                        </h2>
                        {event.map.embed && (
                            <iframe
                                title="Venue map"
                                src={event.map.embed}
                                loading="lazy"
                                allowFullScreen
                                referrerPolicy="no-referrer-when-downgrade"
                                className="h-72 w-full rounded-2xl border-0"
                            />
                        )}
                        <a
                            href={event.map.directions}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block rounded-[10px] bg-brand-500 px-5 py-3 text-sm font-medium text-white"
                        >
                            Get directions
                        </a>
                    </section>
                )}

                <section>
                    <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                        About this event
                    </h2>
                    <p className="whitespace-pre-line">{event.description}</p>
                </section>
            </div>
        </div>
    );
}

EventPage.layout = (page) => <SiteLayout>{page}</SiteLayout>;
