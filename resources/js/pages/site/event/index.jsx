import ShareLink from "@/components/shared/share-link";
import EventCard from "@/components/site/event-card";
import SiteLayout from "@/components/site/layout";
import { Head, useForm } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { FaCalendarAlt, FaMapMarkerAlt } from "react-icons/fa";

const box =
    "rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-white/3";
const heading = "text-lg font-semibold text-gray-900 dark:text-white";
const input =
    "h-11 w-full rounded-[10px] border border-gray-300 bg-white px-4 text-sm text-gray-900 outline-hidden focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white";
const primary =
    "h-12 w-full rounded-[10px] bg-brand-500 font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50";
const stepper =
    "flex size-9 items-center justify-center rounded-full border border-gray-300 text-lg disabled:opacity-30 dark:border-gray-700";
const money = (cents) => `KES ${(cents / 100).toLocaleString()}`;

function Checkout({ event, lines, total, dayLabel, dayId, onClose }) {
    const [method, setMethod] = useState("mpesa");
    const form = useForm({ name: "", phone: "", email: "", terms: false });
    const free = total === 0;
    const soon = !free && method === "pesapal";

    // Escape closes the window, and the page behind does not scroll.
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        if (soon) return;
        form.transform((data) => ({
            ...data,
            day_id: dayId,
            items: lines.map(({ id, qty }) => ({ id, qty })),
        }));
        form.post(`/events/${event.slug}/checkout`, { preserveScroll: true });
    };

    const field = (name, type, label, autoComplete) => (
        <label className="block">
            <span className="mb-1 block text-sm font-medium">{label}</span>
            <input
                className={input}
                type={type}
                autoComplete={autoComplete}
                value={form.data[name]}
                onChange={(e) => form.setData(name, e.target.value)}
            />
            {form.errors[name] && (
                <span className="mt-1 block text-sm text-red-500">
                    {form.errors[name]}
                </span>
            )}
        </label>
    );

    return (
        <div
            className="fixed inset-0 z-99999 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <form
                onSubmit={submit}
                role="dialog"
                aria-modal="true"
                aria-label="Checkout"
                className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-3xl bg-white p-6 text-gray-700 sm:rounded-3xl dark:bg-gray-900 dark:text-gray-300"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Checkout
                        </h2>
                        <p className="text-sm text-gray-500">
                            {event.title}
                            {dayLabel && ` · ${dayLabel}`}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="text-2xl leading-none"
                    >
                        ×
                    </button>
                </div>

                <div className="space-y-2 rounded-xl bg-gray-50 p-4 text-sm dark:bg-white/5">
                    {lines.map((line) => (
                        <div
                            key={line.id}
                            className="flex justify-between gap-3"
                        >
                            <span>
                                {line.qty} × {line.name}
                            </span>
                            <span>
                                {line.cents
                                    ? money(line.cents * line.qty)
                                    : "Free"}
                            </span>
                        </div>
                    ))}
                    <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-white">
                        <span>Total</span>
                        <span>{free ? "Free" : money(total)}</span>
                    </div>
                </div>

                {field("name", "text", "Full name", "name")}
                {field(
                    "phone",
                    "tel",
                    free ? "Phone number" : "M-Pesa phone number",
                    "tel",
                )}
                {field(
                    "email",
                    "email",
                    "Email (optional, to receive your tickets)",
                    "email",
                )}

                {!free && (
                    <fieldset>
                        <legend className="mb-1 text-sm font-medium">
                            Pay with
                        </legend>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                ["mpesa", "M-Pesa", "PIN prompt on your phone"],
                                ["pesapal", "Pesapal", "Coming soon"],
                            ].map(([value, name, help]) => (
                                <label
                                    key={value}
                                    className={`cursor-pointer rounded-xl border p-3 ${method === value ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-gray-200 dark:border-gray-800"}`}
                                >
                                    <span className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                                        <input
                                            type="radio"
                                            name="method"
                                            checked={method === value}
                                            onChange={() => setMethod(value)}
                                        />
                                        {name}
                                    </span>
                                    <span className="mt-1 block text-xs text-gray-500">
                                        {help}
                                    </span>
                                </label>
                            ))}
                        </div>
                        {soon && (
                            <p className="mt-2 text-sm text-orange-500">
                                Pesapal is coming soon. Please choose M-Pesa for
                                now.
                            </p>
                        )}
                    </fieldset>
                )}

                <label className="flex items-start gap-2 text-sm">
                    <input
                        type="checkbox"
                        className="mt-1"
                        checked={form.data.terms}
                        onChange={(e) =>
                            form.setData("terms", e.target.checked)
                        }
                    />
                    <span>
                        I agree to ELPO PAY’s{" "}
                        <a
                            href="/terms"
                            target="_blank"
                            rel="noreferrer"
                            className="text-brand-500 underline"
                        >
                            Terms & Conditions
                        </a>
                        .
                        {!free &&
                            " Payment is confirmed securely by the mobile-money provider."}
                    </span>
                </label>
                {[form.errors.terms, form.errors.items]
                    .filter(Boolean)
                    .map((error) => (
                        <p key={error} className="text-sm text-red-500">
                            {error}
                        </p>
                    ))}

                <button
                    type="submit"
                    className={primary}
                    disabled={form.processing || soon || !form.data.terms}
                >
                    {form.processing
                        ? "Please wait…"
                        : free
                          ? "Get tickets"
                          : `Pay ${money(total)}`}
                </button>
            </form>
        </div>
    );
}

// The key starts a fresh cart and day when a related event is opened.
export default function EventPage(props) {
    return <EventContent key={props.event.slug} {...props} />;
}

function EventContent({ event, related = [] }) {
    const days = event.days ?? [];
    const [dayId, setDayId] = useState(null);
    const [cart, setCart] = useState({});
    const [open, setOpen] = useState(false);
    const day = days.find((d) => d.id === dayId);

    const lines = event.types
        .filter((t) => cart[t.id] > 0)
        .map((t) => {
            const base = Math.round(t.price * 100);
            const fee = event.feeMode === "pass" ? Math.round(base * 0.05) : 0;
            return {
                id: t.id,
                name: t.name,
                qty: cart[t.id],
                cents: base + fee,
            };
        });
    const count = lines.reduce((n, l) => n + l.qty, 0);
    // M-Pesa takes whole shillings, so the total rounds up as it does on the server.
    const total =
        Math.ceil(lines.reduce((n, l) => n + l.qty * l.cents, 0) / 100) * 100;
    const dayFull = day ? count >= day.left : false;
    const canPick = event.onSale && (days.length === 0 || day);

    const add = (id, step) =>
        setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + step }));
    const chooseDay = (id) => {
        setDayId(id);
        setCart({});
    };

    return (
        <>
            <Head title={event.title}>
                {event.linkOnly && <meta name="robots" content="noindex" />}
            </Head>

            {/* Hero: full width, poster right, details bottom left on desktop */}
            <section className="relative isolate overflow-hidden bg-gray-900">
                {event.poster && (
                    <img
                        src={event.poster}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
                    />
                )}

                <div className="mx-auto flex max-w-(--breakpoint-xl) flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row-reverse md:items-end lg:gap-10 lg:py-12">
                    {event.poster && (
                        <img
                            src={event.poster}
                            alt={`${event.title} poster`}
                            className="mx-auto aspect-[4/5] w-full max-w-xs shrink-0 rounded-2xl object-cover shadow-2xl md:mx-0"
                        />
                    )}

                    <header className="min-w-0 space-y-4 text-white md:flex-1 md:pb-4">
                        <span className="inline-block rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">
                            {event.category}
                        </span>
                        <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
                            {event.title}
                        </h1>
                        <div className="space-y-2 text-white/90">
                            <p className="flex items-start gap-2">
                                <FaCalendarAlt
                                    aria-hidden="true"
                                    className="mt-1 shrink-0"
                                />
                                <span>
                                    {event.starts}
                                    {event.ends && ` to ${event.ends}`}
                                </span>
                            </p>
                            <p className="flex items-start gap-2">
                                <FaMapMarkerAlt
                                    aria-hidden="true"
                                    className="mt-1 shrink-0"
                                />
                                <span>
                                    {[event.venue, event.address]
                                        .filter(Boolean)
                                        .join(", ")}
                                </span>
                            </p>
                        </div>
                    </header>
                </div>
            </section>

            <div className="mx-auto max-w-(--breakpoint-xl) space-y-10 px-4 py-8 sm:px-6 lg:py-12">
                <div className="grid items-start gap-6 lg:grid-cols-[1fr_420px]">
                    <div className="space-y-6 lg:col-start-2 lg:row-start-1">
                        {days.length > 0 && (
                            <section className={box}>
                                <h2 className={`mb-3 ${heading}`}>
                                    Choose your day
                                </h2>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {days.map((d) => (
                                        <button
                                            key={d.id}
                                            type="button"
                                            disabled={d.left === 0 || d.past}
                                            onClick={() => chooseDay(d.id)}
                                            aria-pressed={dayId === d.id}
                                            className={`rounded-xl border p-3 text-left text-sm disabled:opacity-50 ${dayId === d.id ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-gray-200 dark:border-gray-800"}`}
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
                            </section>
                        )}

                        <section className={box}>
                            <h2 className={heading}>Tickets</h2>
                            {!event.onSale && (
                                <p className="mt-2 text-sm text-orange-500">
                                    Sales are not open for this event.
                                </p>
                            )}
                            {event.onSale && days.length > 0 && !day && (
                                <p className="mt-2 text-sm text-orange-500">
                                    Choose your day first.
                                </p>
                            )}

                            <div className="mt-3 space-y-3">
                                {event.types.map((type) => (
                                    <div
                                        key={type.id}
                                        className={`flex items-center justify-between gap-4 rounded-xl border p-4 ${cart[type.id] ? "border-brand-500" : "border-gray-200 dark:border-gray-800"}`}
                                    >
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white">
                                                {type.name}
                                            </p>
                                            <p className="font-bold text-brand-500">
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
                                            <span className="text-sm font-semibold text-red-500">
                                                Sold out
                                            </span>
                                        ) : (
                                            canPick && (
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        className={stepper}
                                                        disabled={
                                                            !cart[type.id]
                                                        }
                                                        onClick={() =>
                                                            add(type.id, -1)
                                                        }
                                                        aria-label={`Fewer ${type.name}`}
                                                    >
                                                        −
                                                    </button>
                                                    <span className="w-5 text-center font-semibold">
                                                        {cart[type.id] ?? 0}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        className={stepper}
                                                        disabled={
                                                            (cart[type.id] ??
                                                                0) >=
                                                                type.max ||
                                                            dayFull
                                                        }
                                                        onClick={() =>
                                                            add(type.id, 1)
                                                        }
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

                            {event.onSale && (
                                <div className="mt-4 space-y-3 border-t border-gray-200 pt-4 dark:border-gray-800">
                                    <p className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
                                        <span>
                                            {count}{" "}
                                            {count === 1 ? "ticket" : "tickets"}
                                        </span>
                                        <span>
                                            {count
                                                ? total
                                                    ? money(total)
                                                    : "Free"
                                                : "KES 0"}
                                        </span>
                                    </p>
                                    <button
                                        type="button"
                                        className={primary}
                                        disabled={!count}
                                        onClick={() => setOpen(true)}
                                    >
                                        Checkout
                                    </button>
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="space-y-6 lg:col-start-1 lg:row-start-1">
                        <section className={box}>
                            <h2 className={`mb-2 ${heading}`}>
                                About this event
                            </h2>
                            <p className="whitespace-pre-line">
                                {event.description}
                            </p>
                        </section>

                        {!event.linkOnly && typeof window !== "undefined" && (
                            <section className={box}>
                                <h2 className={`mb-3 ${heading}`}>
                                    Share this event
                                </h2>
                                <ShareLink
                                    link={`${window.location.origin}/events/${event.slug}`}
                                    title={event.title}
                                />
                            </section>
                        )}
                    </div>
                </div>

                {event.map && (
                    <section className={`${box} space-y-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className={heading}>Getting there</h2>
                                <p className="text-sm text-gray-500">
                                    {event.venue}
                                </p>
                            </div>
                            <a
                                href={event.map.directions}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-[10px] bg-brand-500 px-5 py-3 text-sm font-semibold text-white"
                            >
                                View directions
                            </a>
                        </div>
                        {event.map.embed && (
                            <iframe
                                title="Venue map"
                                src={event.map.embed}
                                loading="lazy"
                                allowFullScreen
                                referrerPolicy="no-referrer-when-downgrade"
                                className="h-96 w-full rounded-2xl border-0"
                            />
                        )}
                    </section>
                )}

                {related.length > 0 && (
                    <section>
                        <div className="mb-5 flex items-center gap-4">
                            <h2 className="shrink-0 text-2xl font-semibold text-gray-900 dark:text-white">
                                You May Also Like
                            </h2>
                            <div
                                aria-hidden="true"
                                className="h-0.5 flex-1 rounded-full bg-black"
                            />
                        </div>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {related.map((e) => (
                                <EventCard key={e.slug} event={e} />
                            ))}
                        </div>
                    </section>
                )}

                {open && count > 0 && (
                    <Checkout
                        event={event}
                        lines={lines}
                        total={total}
                        dayId={dayId}
                        dayLabel={day?.label}
                        onClose={() => setOpen(false)}
                    />
                )}
            </div>
        </>
    );
}

EventPage.layout = (page) => <SiteLayout>{page}</SiteLayout>;
