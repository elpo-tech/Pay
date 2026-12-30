import { Link, useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PosterStep from "./poster-step";
import TicketsStep from "./tickets-step";
import ReviewStep from "./review-step";
import VenueExtras from "./venue-extras";

const card =
    "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3";
const control =
    "w-full rounded-[10px] border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:[color-scheme:dark]";
const muted = "text-sm text-gray-500 dark:text-gray-400";

const steps = [
    {
        name: "Basics",
        title: "Tell Us About Your Event",
        help: "This Is The First Thing Supporters Read.",
    },
    {
        name: "Date & Venue",
        title: "When And Where",
        help: "Times Are In Kenyan Time.",
    },
    { name: "Poster", title: "Event Poster", help: "Portrait, 1080 × 1350." },
    {
        name: "Tickets",
        title: "Ticket Types",
        help: "Regular, VIP And Any Other You Like.",
    },
    {
        name: "Review",
        title: "Review And Publish",
        help: "Check Everything Before Going Live.",
    },
];

function Field({ title, hint, error, children }) {
    return (
        <label className="block">
            <span className="mb-1.5 flex justify-between gap-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                {title}
                {hint && (
                    <span className="font-normal text-gray-400">{hint}</span>
                )}
            </span>
            {children}
            {error && (
                <span className="mt-1.5 block text-sm text-red-500">
                    {error}
                </span>
            )}
        </label>
    );
}

function Stepper({ step, event }) {
    return (
        <ol
            className={`${card} mb-5 flex items-center justify-between gap-2 px-4 py-4 sm:px-6`}
        >
            {steps.map(({ name }, i) => {
                const number = i + 1;
                const active = number === step;
                const done = number < step;
                const content = (
                    <span className="flex items-center gap-2">
                        <span
                            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${active ? "bg-brand-500 text-white" : done ? "bg-brand-50 text-brand-500 dark:bg-brand-500/15" : "bg-gray-100 text-gray-400 dark:bg-white/5"}`}
                        >
                            {done ? "✓" : number}
                        </span>
                        <span
                            className={`hidden text-sm md:inline ${active ? "font-semibold text-gray-800 dark:text-white/90" : muted}`}
                        >
                            {name}
                        </span>
                    </span>
                );

                return (
                    <li key={name}>
                        {event ? (
                            <Link
                                href={`/tickets/${event.id}/edit?step=${number}`}
                            >
                                {content}
                            </Link>
                        ) : (
                            content
                        )}
                    </li>
                );
            })}
        </ol>
    );
}

export default function EventForm({ event, step, categories }) {
    const form = useForm({
        title: event?.title ?? "",
        category: event?.category ?? "",
        description: event?.description ?? "",
        visibility: event?.visibility ?? "public",
        starts_at: event?.starts_at ?? "",
        ends_at: event?.ends_at ?? "",
        venue: event?.venue ?? "",
        address: event?.address ?? "",
        map_query: event?.map_query ?? "",
        by_day: (event?.days?.length ?? 0) > 0,
        days: event?.days ?? [],
    });

    const bind = (name) => ({
        value: form.data[name],
        onChange: (e) => form.setData(name, e.target.value),
    });

    const save = (e) => {
        e.preventDefault();
        form.transform((data) => ({ ...data, step }));
        if (event) form.put(`/tickets/${event.id}`);
        else form.post("/tickets");
    };

    const current = steps[step - 1];

    return (
        <>
            <PageMeta title="Create Event" description="Create An Event" />
            <PageBreadcrumb pageTitle={event ? "Edit Event" : "Create Event"} />

            <div className="mx-auto max-w-3xl">
                <Stepper step={step} event={event} />

                <div className={card}>
                    <div className="border-b border-gray-200 px-5 py-4 sm:px-8 dark:border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                            {current.title}
                        </h2>
                        <p className={muted}>{current.help}</p>
                    </div>

                    {step === 3 ? (
                        <PosterStep event={event} />
                    ) : step === 4 ? (
                        <TicketsStep event={event} />
                    ) : step === 5 ? (
                        <ReviewStep event={event} />
                    ) : (
                        <form onSubmit={save} noValidate>
                            <div className="space-y-6 px-5 py-6 sm:px-8">
                                {step === 1 && (
                                    <>
                                        <Field
                                            title="Event Title"
                                            hint={`${form.data.title.length}/120`}
                                            error={form.errors.title}
                                        >
                                            <Input
                                                {...bind("title")}
                                                maxLength={120}
                                                placeholder="Campus Night 2027"
                                            />
                                        </Field>
                                        <Field
                                            title="Category"
                                            error={form.errors.category}
                                        >
                                            <select
                                                className={control}
                                                {...bind("category")}
                                            >
                                                <option value="">
                                                    Choose A Category
                                                </option>
                                                {categories.map((c) => (
                                                    <option key={c}>{c}</option>
                                                ))}
                                            </select>
                                        </Field>
                                        <Field
                                            title="Description"
                                            error={form.errors.description}
                                        >
                                            <textarea
                                                rows={6}
                                                className={control}
                                                placeholder="What Is Happening, Who Is Performing, What To Expect…"
                                                {...bind("description")}
                                            />
                                        </Field>
                                        <fieldset>
                                            <legend className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Who Can See It?
                                            </legend>
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                {[
                                                    [
                                                        "public",
                                                        "Public",
                                                        "Listed On The ELPO PAY Website.",
                                                    ],
                                                    [
                                                        "link",
                                                        "Link Only",
                                                        "Only People With Your Link.",
                                                    ],
                                                ].map(([value, name, text]) => (
                                                    <label
                                                        key={value}
                                                        className={`cursor-pointer rounded-xl border p-4 ${form.data.visibility === value ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-gray-200 dark:border-gray-800"}`}
                                                    >
                                                        <span className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white/90">
                                                            <input
                                                                type="radio"
                                                                name="visibility"
                                                                value={value}
                                                                checked={
                                                                    form.data
                                                                        .visibility ===
                                                                    value
                                                                }
                                                                onChange={() =>
                                                                    form.setData(
                                                                        "visibility",
                                                                        value,
                                                                    )
                                                                }
                                                            />
                                                            {name}
                                                        </span>
                                                        <span
                                                            className={`mt-1 block ${muted}`}
                                                        >
                                                            {text}
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        </fieldset>
                                    </>
                                )}

                                {step === 2 && (
                                    <>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Field
                                                title="Starts"
                                                error={form.errors.starts_at}
                                            >
                                                <input
                                                    type="datetime-local"
                                                    className={control}
                                                    {...bind("starts_at")}
                                                />
                                            </Field>
                                            <Field
                                                title="Ends"
                                                error={form.errors.ends_at}
                                            >
                                                <input
                                                    type="datetime-local"
                                                    className={control}
                                                    min={form.data.starts_at}
                                                    {...bind("ends_at")}
                                                />
                                            </Field>
                                        </div>
                                        <Field
                                            title="Venue"
                                            error={form.errors.venue}
                                        >
                                            <Input
                                                {...bind("venue")}
                                                placeholder="KICC Grounds"
                                            />
                                        </Field>
                                        <Field
                                            title="Directions Or Address"
                                            hint="Optional"
                                            error={form.errors.address}
                                        >
                                            <Input
                                                {...bind("address")}
                                                placeholder="Next To The Main Gate"
                                            />
                                        </Field>
                                        <VenueExtras form={form} />
                                    </>
                                )}
                            </div>

                            <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4 sm:px-8 dark:border-gray-800">
                                <Link
                                    href={
                                        step === 2
                                            ? `/tickets/${event.id}/edit?step=1`
                                            : "/tickets"
                                    }
                                    className="text-sm font-medium text-gray-500"
                                >
                                    {step === 2 ? "← Back" : "Cancel"}
                                </Link>
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    {form.processing
                                        ? "Saving…"
                                        : "Save And Continue"}
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

EventForm.layout = (page) => <AppLayout>{page}</AppLayout>;
