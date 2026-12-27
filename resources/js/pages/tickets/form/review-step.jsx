import { Link, router, useForm } from "@inertiajs/react";
import { Button } from "@/components/ui/button";

const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-semibold text-gray-800 dark:text-white/90";
const when = (value) =>
    value
        ? new Date(value).toLocaleString("en-KE", {
              dateStyle: "medium",
              timeStyle: "short",
          })
        : "—";

export default function ReviewStep({ event }) {
    const reject = useForm({ note: "" });
    const options = { preserveScroll: true };
    const draft = event.status === "draft";
    const waiting = event.status === "pending_review";

    return (
        <>
            <div className="space-y-6 px-5 py-6 sm:px-8">
                {waiting && (
                    <p className="rounded-xl bg-orange-50 p-4 text-sm text-orange-700 dark:bg-orange-500/10 dark:text-orange-400">
                        Waiting for approval from ELPO PAY.
                    </p>
                )}
                {event.status === "published" && (
                    <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400">
                        This event is published.
                    </p>
                )}
                {draft && event.review_note && (
                    <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
                        Changes needed: {event.review_note}
                    </p>
                )}

                <div className="grid gap-6 sm:grid-cols-[200px_1fr]">
                    {event.poster ? (
                        <img
                            src={event.poster}
                            alt="Event poster"
                            className="aspect-[4/5] w-full max-w-[200px] rounded-xl object-cover"
                        />
                    ) : (
                        <div
                            className={`flex aspect-[4/5] max-w-[200px] items-center justify-center rounded-xl border border-dashed border-gray-300 ${muted}`}
                        >
                            No poster
                        </div>
                    )}
                    <div className="space-y-3">
                        <h3 className={`text-xl ${strong}`}>{event.title}</h3>
                        <p className={muted}>
                            {event.category} ·{" "}
                            {event.visibility === "link"
                                ? "Link only"
                                : "Public"}
                        </p>
                        <p className={muted}>
                            {when(event.starts_at)} to {when(event.ends_at)}
                        </p>
                        <p className={muted}>
                            {[event.venue, event.address]
                                .filter(Boolean)
                                .join(", ")}
                        </p>
                        <p className="text-sm whitespace-pre-line text-gray-700 dark:text-gray-300">
                            {event.description}
                        </p>
                    </div>
                </div>

                <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
                    {event.types.map((type) => (
                        <div
                            key={type.id}
                            className="flex justify-between gap-4 p-4"
                        >
                            <div>
                                <p className={strong}>{type.name}</p>
                                <p className={muted}>
                                    {type.quantity} available
                                </p>
                            </div>
                            <p className={strong}>
                                {Number(type.price)
                                    ? `KES ${Number(type.price).toLocaleString()}`
                                    : "Free"}
                            </p>
                        </div>
                    ))}
                </div>

                {draft && event.problems.length > 0 && (
                    <div className="rounded-xl border border-orange-200 p-4 dark:border-orange-500/30">
                        <p className={`mb-2 text-sm ${strong}`}>
                            Finish these before publishing:
                        </p>
                        <ul className="space-y-1">
                            {event.problems.map((problem) => (
                                <li key={problem.text}>
                                    <Link
                                        href={problem.link}
                                        className="text-sm text-brand-500"
                                    >
                                        {problem.text} →
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {waiting && event.canReview && (
                    <div className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                        <p className={strong}>Admin review</p>
                        <Button
                            type="button"
                            onClick={() =>
                                router.post(
                                    `/tickets/${event.id}/approve`,
                                    {},
                                    options,
                                )
                            }
                        >
                            Approve and publish
                        </Button>
                        <textarea
                            rows={3}
                            value={reject.data.note}
                            onChange={(e) =>
                                reject.setData("note", e.target.value)
                            }
                            placeholder="What should the organizer change?"
                            className="w-full rounded-[10px] border border-gray-300 bg-white p-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                        />
                        {reject.errors.note && (
                            <p className="text-sm text-red-500">
                                {reject.errors.note}
                            </p>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            disabled={reject.processing}
                            onClick={() =>
                                reject.post(
                                    `/tickets/${event.id}/reject`,
                                    options,
                                )
                            }
                        >
                            Send back
                        </Button>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4 sm:px-8 dark:border-gray-800">
                <Link
                    href={`/tickets/${event.id}/edit?step=4`}
                    className="text-sm font-medium text-gray-500"
                >
                    ← Back
                </Link>
                {draft ? (
                    <Button
                        type="button"
                        disabled={event.problems.length > 0}
                        onClick={() =>
                            router.post(
                                `/tickets/${event.id}/publish`,
                                {},
                                options,
                            )
                        }
                    >
                        {event.needsReview
                            ? "Submit for approval"
                            : "Publish event"}
                    </Button>
                ) : (
                    <Link
                        href="/tickets"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to my events
                    </Link>
                )}
            </div>
        </>
    );
}
