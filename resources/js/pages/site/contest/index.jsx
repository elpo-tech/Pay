import SiteLayout from "@/components/site/layout";
import { Head, router, useForm } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { FaCalendarAlt } from "react-icons/fa";
import ShareLink from "@/components/shared/share-link";

const input =
    "h-11 w-full rounded-[10px] border border-gray-300 bg-white px-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white";
const button =
    "h-11 w-full rounded-[10px] bg-brand-500 text-sm font-medium text-white disabled:opacity-60";

function VoteDialog({ contest, nominee, onClose }) {
    const { mode } = contest;
    const [type, setType] = useState(mode === "paid" ? "paid" : "free");
    const [sent, setSent] = useState(false);
    const form = useForm({
        phone: "",
        code: "",
        quantity: 10,
        nominee_id: nominee.id,
    });

    const cents = Math.round(contest.price * 100);
    const each =
        cents + (contest.fee_mode === "pass" ? Math.round(cents * 0.05) : 0);
    const total = Math.ceil((each * form.data.quantity) / 100);

    const submit = (e) => {
        e.preventDefault();
        const base = `/contests/${contest.slug}`;
        if (type === "paid")
            return form.post(`${base}/pay`, { preserveScroll: true });
        if (!sent)
            return form.post(`${base}/code`, {
                preserveScroll: true,
                onSuccess: () => setSent(true),
            });
        form.post(`${base}/free`, { preserveScroll: true, onSuccess: onClose });
    };

    const field = (name, props) => (
        <div>
            <input
                className={input}
                value={form.data[name]}
                onChange={(e) => form.setData(name, e.target.value)}
                aria-label={props.placeholder}
                {...props}
            />
            {form.errors[name] && (
                <p className="mt-1 text-sm text-red-500">{form.errors[name]}</p>
            )}
        </div>
    );

    return (
        <div
            className="fixed inset-0 z-999 flex items-end justify-center bg-black/60 p-4 sm:items-center"
            role="dialog"
            aria-modal="true"
        >
            <form
                onSubmit={submit}
                className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 dark:bg-gray-900"
            >
                <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Vote for {nominee.name}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="text-xl"
                    >
                        ×
                    </button>
                </div>
                {mode === "hybrid" && (
                    <div className="grid grid-cols-2 gap-2">
                        {[
                            ["free", "Free vote"],
                            ["paid", "Buy votes"],
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setType(value)}
                                className={`rounded-lg border py-2 text-sm font-medium ${type === value ? "border-brand-500 text-brand-500" : "border-gray-200 dark:border-gray-800"}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}
                {type === "paid" &&
                    field("quantity", {
                        type: "number",
                        min: 1,
                        placeholder: "Number of votes",
                    })}
                {field("phone", {
                    type: "tel",
                    placeholder: "Phone number, e.g. 0712 345 678",
                })}
                {type === "free" &&
                    sent &&
                    field("code", {
                        inputMode: "numeric",
                        maxLength: 6,
                        placeholder: "6-digit code from SMS",
                    })}
                {form.errors.nominee_id && (
                    <p className="text-sm text-red-500">
                        {form.errors.nominee_id}
                    </p>
                )}
                <button
                    type="submit"
                    className={button}
                    disabled={form.processing}
                >
                    {form.processing
                        ? "Please wait…"
                        : type === "paid"
                          ? `Pay KES ${total.toLocaleString()} with M-Pesa`
                          : sent
                            ? "Cast my vote"
                            : "Send me a code"}
                </button>
            </form>
        </div>
    );
}

function VoteShare({ votes, nominees }) {
    // Hidden or ranks-only contests send no counts, so no bar is shown.
    if (votes === null) return null;

    const total = nominees.reduce((sum, n) => sum + n.votes, 0);
    const percent = total ? (votes / total) * 100 : 0;

    return (
        <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-gray-900 dark:text-white">
                <span>
                    {votes.toLocaleString()} {votes === 1 ? "vote" : "votes"}
                </span>
                <span>{percent.toFixed(1)}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                <div
                    className="h-full rounded-full bg-green-500 transition-all duration-700"
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}

export default function ContestPage({ contest, categories }) {
    useEffect(() => {
        if (!contest.open) return;
        const timer = setInterval(
            () => router.reload({ only: ["categories"] }),
            15000,
        );
        return () => clearInterval(timer);
    }, [contest.open]);

    // A nominee's shared link ends with ?nominee=CODE and highlights their card.
    const shared =
        typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("nominee")
            : null;
    const [choice, setChoice] = useState(null);
    const [copied, setCopied] = useState(null);

    const share = (code) =>
        navigator.clipboard
            ?.writeText(
                `${window.location.origin}/contests/${contest.slug}?nominee=${code}`,
            )
            .then(() => setCopied(code));

    return (
        <>
            <Head title={contest.title}>
                {contest.linkOnly && <meta name="robots" content="noindex" />}
            </Head>

            {/* Hero: full width, banner right, details bottom left on desktop */}
            <section className="relative isolate overflow-hidden bg-gray-900">
                {contest.banner && (
                    <img
                        src={contest.banner}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
                    />
                )}

                <div className="mx-auto flex max-w-(--breakpoint-xl) flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row-reverse md:items-end lg:gap-10 lg:py-12">
                    {contest.banner && (
                        <img
                            src={contest.banner}
                            alt={`${contest.title} banner`}
                            className="aspect-video w-full rounded-2xl object-cover shadow-2xl md:w-1/2"
                        />
                    )}

                    <header className="min-w-0 space-y-4 text-white md:flex-1 md:pb-4">
                        <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
                            {contest.title}
                        </h1>
                        <p
                            className={`flex items-start gap-2 font-medium ${contest.open ? "text-green-400" : "text-orange-400"}`}
                        >
                            <FaCalendarAlt
                                aria-hidden="true"
                                className="mt-1 shrink-0"
                            />
                            <span>
                                {contest.open
                                    ? `Voting closes ${contest.closes}`
                                    : `Voting is not open. Window: ${contest.opens} to ${contest.closes}`}
                            </span>
                        </p>
                    </header>
                </div>
            </section>

            <div className="mx-auto max-w-(--breakpoint-xl) space-y-10 px-4 py-10 sm:px-6">
                <div className="space-y-3">
                    <p className="whitespace-pre-line">{contest.description}</p>
                    {!contest.linkOnly && typeof window !== "undefined" && (
                        <ShareLink
                            link={`${window.location.origin}/contests/${contest.slug}`}
                            title={`Vote in ${contest.title}`}
                        />
                    )}
                </div>

                {categories.map((category) => (
                    <section key={category.id}>
                        <h1 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
                            {category.name}
                        </h1>
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {category.nominees.map((n) => (
                                <article
                                    key={n.id}
                                    className={`flex flex-col overflow-hidden rounded-2xl border ${shared === n.code ? "border-brand-500 ring-4 ring-brand-500/30" : "border-gray-200 dark:border-gray-800"}`}
                                >
                                    <div className="relative flex aspect-square items-center justify-center bg-gray-100 text-4xl font-bold text-gray-300 dark:bg-white/5">
                                        {n.photo ? (
                                            <img
                                                src={n.photo}
                                                alt={n.name}
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            n.name[0]
                                        )}
                                        {n.rank && (
                                            <span className="absolute top-2 left-2 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
                                                #{n.rank}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col gap-2 p-3">
                                        <h3 className="font-semibold text-gray-900 dark:text-white">
                                            {n.name}
                                        </h3>
                                        <p className="text-xs text-gray-500">
                                            {n.code}
                                        </p>
                                        <VoteShare
                                            votes={n.votes}
                                            nominees={category.nominees}
                                        />
                                        {n.bio && (
                                            <p className="text-sm">{n.bio}</p>
                                        )}
                                        <div className="mt-auto space-y-2">
                                            {contest.open && (
                                                <button
                                                    type="button"
                                                    className={button}
                                                    onClick={() => setChoice(n)}
                                                >
                                                    Vote
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="w-full text-sm text-brand-500"
                                                onClick={() => share(n.code)}
                                            >
                                                {copied === n.code
                                                    ? "Link copied"
                                                    : "Share"}
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                ))}

                {contest.rules && (
                    <section>
                        <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                            Rules
                        </h2>
                        <p className="whitespace-pre-line">{contest.rules}</p>
                    </section>
                )}

                {choice && (
                    <VoteDialog
                        contest={contest}
                        nominee={choice}
                        onClose={() => setChoice(null)}
                    />
                )}
            </div>
        </>
    );
}

ContestPage.layout = (page) => <SiteLayout>{page}</SiteLayout>;
