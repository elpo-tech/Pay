import ShareLink from "@/components/shared/share-link";
import SiteLayout from "@/components/site/layout";
import { Head, useForm } from "@inertiajs/react";
import { useState } from "react";

const input =
    "w-full rounded-[10px] border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white";
const box = "rounded-2xl border border-gray-200 p-5 dark:border-gray-800";
const heading = "text-lg font-semibold text-gray-900 dark:text-white";
const money = (value) => `KES ${value.toLocaleString()}`;

function DonateForm({ campaign }) {
    const fixed = campaign.mode === "fixed";
    const form = useForm({
        amount: campaign.mode === "suggested" ? campaign.amounts[0] : "",
        quantity: 1,
        phone: "",
        name: "",
        email: "",
        message: "",
        anonymous: false,
        cover_fee: false,
        wants_updates: false,
    });

    const shillings = fixed
        ? campaign.amounts[0] * form.data.quantity
        : Number(form.data.amount);
    const total = form.data.cover_fee
        ? Math.ceil((shillings * 100 + Math.round(shillings * 5)) / 100)
        : shillings;

    const submit = (e) => {
        e.preventDefault();
        form.post(`/campaigns/${campaign.slug}/donate`, {
            preserveScroll: true,
        });
    };

    const field = (name, props) => (
        <div>
            <input
                className={input}
                aria-label={props.placeholder}
                value={form.data[name]}
                onChange={(e) => form.setData(name, e.target.value)}
                {...props}
            />
            {form.errors[name] && (
                <p className="mt-1 text-sm text-red-500">{form.errors[name]}</p>
            )}
        </div>
    );

    const check = (name, text) => (
        <label className="flex items-center gap-2 text-sm">
            <input
                type="checkbox"
                checked={form.data[name]}
                onChange={(e) => form.setData(name, e.target.checked)}
            />
            {text}
        </label>
    );

    return (
        <form onSubmit={submit} className={`${box} space-y-3`}>
            <h2 className={heading}>Donate</h2>
            {campaign.mode === "suggested" && (
                <div className="grid grid-cols-2 gap-2">
                    {campaign.amounts.map((a) => (
                        <button
                            key={a}
                            type="button"
                            onClick={() => form.setData("amount", a)}
                            className={`rounded-lg border py-2 text-sm font-medium ${Number(form.data.amount) === a ? "border-brand-500 text-brand-500" : "border-gray-200 dark:border-gray-800"}`}
                        >
                            {money(a)}
                        </button>
                    ))}
                </div>
            )}
            {fixed ? (
                <>
                    <p className="text-sm">
                        Each contribution is {money(campaign.amounts[0])}. How
                        many?
                    </p>
                    {field("quantity", {
                        type: "number",
                        min: 1,
                        placeholder: "Number of contributions",
                    })}
                </>
            ) : (
                field("amount", {
                    type: "number",
                    min: 10,
                    placeholder: "Amount in KES",
                })
            )}
            {field("phone", {
                type: "tel",
                placeholder: "M-Pesa number, e.g. 0712 345 678",
            })}
            {field("name", { placeholder: "Your name (optional)" })}
            {field("email", {
                type: "email",
                placeholder: "Email for receipt (optional)",
            })}
            {field("message", {
                maxLength: 200,
                placeholder: "Message of support (optional)",
            })}
            {check("anonymous", "Give anonymously")}

            {/*check(
                "cover_fee",
                "Add the 5% fee so the cause gets my full amount",
            )*/}
            {check("wants_updates", "Send me updates")}
            <button
                type="submit"
                disabled={form.processing}
                className="h-12 w-full rounded-[10px] bg-brand-500 font-medium text-white disabled:opacity-60"
            >
                {form.processing
                    ? "Please wait…"
                    : total
                      ? `Donate ${money(total)} with M-Pesa`
                      : "Donate with M-Pesa"}
            </button>
        </form>
    );
}

function Report({ slug }) {
    const [open, setOpen] = useState(false);
    const form = useForm({ reason: "" });

    const submit = (e) => {
        e.preventDefault();
        form.post(`/campaigns/${slug}/report`, {
            preserveScroll: true,
            onSuccess: () => setOpen(false),
        });
    };

    if (!open)
        return (
            <button
                type="button"
                className="text-sm text-gray-500 underline"
                onClick={() => setOpen(true)}
            >
                Report this campaign
            </button>
        );

    return (
        <form onSubmit={submit} className="space-y-2">
            <textarea
                rows={3}
                className={input}
                aria-label="Reason"
                placeholder="What is wrong?"
                value={form.data.reason}
                onChange={(e) => form.setData("reason", e.target.value)}
            />
            {form.errors.reason && (
                <p className="text-sm text-red-500">{form.errors.reason}</p>
            )}
            <button
                type="submit"
                disabled={form.processing}
                className="text-sm font-medium text-red-500"
            >
                Send report
            </button>
        </form>
    );
}

export default function CampaignPage({ campaign, recent, updates }) {
    const percent = campaign.goal
        ? Math.min(100, (campaign.raised / campaign.goal) * 100)
        : 0;

    return (
        <div className="mx-auto grid max-w-(--breakpoint-xl) items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_380px]">
            <Head title={campaign.title}>
                {campaign.linkOnly && <meta name="robots" content="noindex" />}
            </Head>

            {/* Title spans both columns on desktop */}
            <h1 className="text-heading-six font-semibold text-gray-900 lg:col-span-2 dark:text-white">
                {campaign.title}
            </h1>

            <div className="space-y-6">
                {campaign.cover && (
                    <img
                        src={campaign.cover}
                        alt=""
                        className="aspect-video w-full rounded-2xl object-cover"
                    />
                )}
                <div className="space-y-2">
                    <p className="text-sm font-medium text-brand-500">
                        {campaign.category} - {campaign.county}
                    </p>
                    <p className="text-sm text-gray-500">
                        By {campaign.organizer}- For {campaign.beneficiary_name}
                    </p>
                </div>
                <p className="whitespace-pre-line">{campaign.story}</p>

                {updates.length > 0 && (
                    <section className={`${box} space-y-4`}>
                        <h2 className={heading}>Updates</h2>
                        {updates.map((u) => (
                            <div key={u.id}>
                                <p className="text-xs text-gray-500">
                                    {u.date}
                                </p>
                                <p className="whitespace-pre-line">{u.body}</p>
                            </div>
                        ))}
                    </section>
                )}
                <Report slug={campaign.slug} />
            </div>

            <aside className="space-y-4">
                <div className={`${box} space-y-3`}>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {money(campaign.raised)}
                    </p>
                    {campaign.goal && (
                        <>
                            <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                                <div
                                    className="h-full rounded-full bg-brand-500 transition-all"
                                    style={{ width: `${percent}%` }}
                                />
                            </div>
                            <p className="text-sm text-gray-500">
                                {percent.toFixed(0)}% of {money(campaign.goal)}
                            </p>
                        </>
                    )}
                    <p className="text-sm text-gray-500">
                        {campaign.donors} donations
                        {campaign.daysLeft !== null &&
                            ` - ${campaign.daysLeft} days left`}
                    </p>
                </div>

                {campaign.open ? (
                    <DonateForm campaign={campaign} />
                ) : (
                    <p className={`${box} text-orange-500`}>
                        This campaign is not accepting donations.
                    </p>
                )}

                {!campaign.linkOnly && typeof window !== "undefined" && (
                    <div className={box}>
                        <ShareLink
                            link={`${window.location.origin}/campaigns/${campaign.slug}`}
                            title={campaign.title}
                        />
                    </div>
                )}

                {recent.length > 0 && (
                    <div className={`${box} space-y-3`}>
                        <h2 className={heading}>Recent supporters</h2>
                        {recent.map((r) => (
                            <div key={r.id}>
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {r.name} - {money(r.amount)}
                                </p>
                                {r.message && (
                                    <p className="text-sm">{r.message}</p>
                                )}
                                <p className="text-xs text-gray-500">
                                    {r.when}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </aside>
        </div>
    );
}

CampaignPage.layout = (page) => <SiteLayout>{page}</SiteLayout>;
