import { Link, useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";

const card =
    "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3";
const control =
    "w-full rounded-[10px] border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-hidden focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:[color-scheme:dark]";

function Section({ title, help, children }) {
    return (
        <section className={card}>
            <header className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {title}
                </h2>
                <p className="text-sm text-gray-500">{help}</p>
            </header>
            <div className="grid gap-5 p-5 sm:grid-cols-2">{children}</div>
        </section>
    );
}

export default function ContestForm({ contest }) {
    const form = useForm({
        title: contest?.title ?? "",
        description: contest?.description ?? "",
        rules: contest?.rules ?? "",
        starts_at: contest?.starts_at ?? "",
        ends_at: contest?.ends_at ?? "",
        mode: contest?.mode ?? "paid",
        price: contest?.price ?? "10",
        fee_mode: contest?.fee_mode ?? "absorb",
        results: contest?.results ?? "live",
        visibility: contest?.visibility ?? "public",
    });

    const save = (e) => {
        e.preventDefault();
        if (contest) form.put(`/vote/${contest.id}`);
        else form.post("/vote");
    };

    const bind = (name) => ({
        className: control,
        value: form.data[name],
        onChange: (e) => form.setData(name, e.target.value),
    });

    const field = (name, title, input, wide = false) => (
        <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
            <span className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                {title}
            </span>
            {input}
            {form.errors[name] && (
                <span className="mt-1 block text-sm text-red-500">
                    {form.errors[name]}
                </span>
            )}
        </label>
    );

    const select = (name, title, options) =>
        field(
            name,
            title,
            <select {...bind(name)}>
                {options.map(([v, t]) => (
                    <option key={v} value={v}>
                        {t}
                    </option>
                ))}
            </select>,
        );

    return (
        <>
            <PageMeta title="Contest" description="Voting contest details" />
            <PageBreadcrumb
                pageTitle={contest ? "Edit contest" : "Create contest"}
            />

            <form
                onSubmit={save}
                noValidate
                className="mx-auto max-w-3xl space-y-5"
            >
                <Section
                    title="About the contest"
                    help="What voters read first."
                >
                    {field(
                        "title",
                        "Title",
                        <input
                            {...bind("title")}
                            maxLength={120}
                            placeholder="Campus Talent Awards"
                        />,
                        true,
                    )}
                    {field(
                        "description",
                        "Description",
                        <textarea rows={4} {...bind("description")} />,
                        true,
                    )}
                    {field(
                        "rules",
                        "Rules (optional)",
                        <textarea rows={3} {...bind("rules")} />,
                        true,
                    )}
                </Section>

                <Section
                    title="Voting window"
                    help="Voting closes exactly at the end time."
                >
                    {field(
                        "starts_at",
                        "Opens",
                        <input type="datetime-local" {...bind("starts_at")} />,
                    )}
                    {field(
                        "ends_at",
                        "Closes",
                        <input type="datetime-local" {...bind("ends_at")} />,
                    )}
                </Section>

                <Section
                    title="How people vote"
                    help="ELPO PAY takes 5% of paid votes. Free votes cost nothing."
                >
                    {select("mode", "Voting type", [
                        ["paid", "Paid votes"],
                        ["free", "Free: one a day per phone"],
                        ["hybrid", "One free a day, plus paid"],
                    ])}
                    {form.data.mode !== "free" &&
                        field(
                            "price",
                            "Price per vote (KES, minimum 5)",
                            <input type="number" min={5} {...bind("price")} />,
                        )}
                    {form.data.mode !== "free" &&
                        select("fee_mode", "Who pays the 5%?", [
                            ["absorb", "I pay it from my earnings"],
                            ["pass", "The voter pays it on top"],
                        ])}
                    {select("results", "Results during voting", [
                        ["live", "Show the live leaderboard"],
                        ["ranks", "Show ranks only"],
                        ["hidden", "Hide until closed"],
                    ])}
                    {select("visibility", "Who can see it?", [
                        ["public", "Public"],
                        ["link", "Link only"],
                    ])}
                </Section>

                <div className="flex items-center justify-between">
                    <Link
                        href="/vote"
                        className="text-sm font-medium text-gray-500"
                    >
                        Cancel
                    </Link>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? "Saving…" : "Save contest"}
                    </Button>
                </div>
            </form>
        </>
    );
}

ContestForm.layout = (page) => <AppLayout>{page}</AppLayout>;
