import { Link, useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";

const card =
    "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3";
const control =
    "w-full rounded-[10px] border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-hidden focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:[color-scheme:dark]";

// Crops the cover to 16:9 so large phone photos upload quickly.
async function cropCover(file) {
    const image = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 900;
    const scale = Math.max(1600 / image.width, 900 / image.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1600, 900);
    ctx.drawImage(
        image,
        (1600 - image.width * scale) / 2,
        (900 - image.height * scale) / 2,
        image.width * scale,
        image.height * scale,
    );
    const blob = await new Promise((done) =>
        canvas.toBlob(done, "image/jpeg", 0.85),
    );
    return new File([blob], "cover.jpg", { type: "image/jpeg" });
}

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

export default function CampaignForm({ campaign, categories }) {
    const form = useForm({
        title: campaign?.title ?? "",
        category: campaign?.category ?? "",
        story: campaign?.story ?? "",
        beneficiary_type: campaign?.beneficiary_type ?? "myself",
        beneficiary_name: campaign?.beneficiary_name ?? "",
        county: campaign?.county ?? "",
        contact_phone: campaign?.contact_phone ?? "",
        goal: campaign?.goal ?? "",
        deadline: campaign?.deadline ?? "",
        mode: campaign?.mode ?? "suggested",
        amounts: campaign?.amounts ?? "100, 500, 1000, 5000",
        visibility: campaign?.visibility ?? "public",
        cover: null,
        documents: [],
    });

    const save = (e) => {
        e.preventDefault();
        // Files can only be sent with POST.
        form.post(campaign ? `/fund/${campaign.id}` : "/fund");
    };

    const bind = (name) => ({
        className: control,
        value: form.data[name],
        onChange: (e) => form.setData(name, e.target.value),
    });
    const errorFor = (name) =>
        Object.entries(form.errors).find(
            ([key]) => key === name || key.startsWith(`${name}.`),
        )?.[1];

    const field = (name, title, input, wide = false) => (
        <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
            <span className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                {title}
            </span>
            {input}
            {errorFor(name) && (
                <span className="mt-1 block text-sm text-red-500">
                    {errorFor(name)}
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
            <PageMeta title="Campaign" description="Campaign details" />
            <PageBreadcrumb
                pageTitle={campaign ? "Edit campaign" : "Start a campaign"}
            />

            <form
                onSubmit={save}
                noValidate
                className="mx-auto max-w-3xl space-y-5"
            >
                <Section
                    title="Your cause"
                    help="Tell supporters what the money is for."
                >
                    {field(
                        "title",
                        "Title",
                        <input
                            {...bind("title")}
                            maxLength={120}
                            placeholder="Help Jane return to school"
                        />,
                        true,
                    )}
                    {select("category", "Category", [
                        ["", "Choose a category"],
                        ...categories.map((c) => [c, c]),
                    ])}
                    {field(
                        "county",
                        "County",
                        <input
                            {...bind("county")}
                            placeholder="Tharaka-Nithi"
                        />,
                    )}
                    {field(
                        "story",
                        "Story (at least 50 characters)",
                        <textarea rows={7} {...bind("story")} />,
                        true,
                    )}
                    {field(
                        "cover",
                        "Cover picture",
                        <input
                            type="file"
                            accept="image/jpeg,image/png"
                            className="block w-full text-sm text-gray-500"
                            onChange={async (e) =>
                                e.target.files[0] &&
                                form.setData(
                                    "cover",
                                    await cropCover(e.target.files[0]),
                                )
                            }
                        />,
                        true,
                    )}
                </Section>

                <Section
                    title="Who benefits"
                    help="Supporting documents are seen only by ELPO PAY."
                >
                    {select("beneficiary_type", "Beneficiary", [
                        ["myself", "Myself"],
                        ["someone", "Someone else"],
                        ["organization", "An organization"],
                    ])}
                    {field(
                        "beneficiary_name",
                        "Beneficiary name",
                        <input {...bind("beneficiary_name")} />,
                    )}
                    {field(
                        "contact_phone",
                        "Contact phone",
                        <input
                            type="tel"
                            {...bind("contact_phone")}
                            placeholder="0712 345 678"
                        />,
                    )}
                    {field(
                        "documents",
                        "Documents, up to 3 (PDF or picture)",
                        <input
                            type="file"
                            multiple
                            accept=".pdf,image/jpeg,image/png"
                            className="block w-full text-sm text-gray-500"
                            onChange={(e) =>
                                form.setData("documents", [...e.target.files])
                            }
                        />,
                    )}
                </Section>

                <Section
                    title="Donations"
                    help="Goal and deadline are optional. ELPO PAY takes 5% of each donation."
                >
                    {field(
                        "goal",
                        "Goal (KES)",
                        <input type="number" min={100} {...bind("goal")} />,
                    )}
                    {field(
                        "deadline",
                        "Deadline",
                        <input type="date" {...bind("deadline")} />,
                    )}
                    {select("mode", "How people give", [
                        ["suggested", "Suggested amounts, or any amount"],
                        ["open", "Any amount"],
                        ["fixed", "A fixed amount"],
                    ])}
                    {form.data.mode !== "open" &&
                        field(
                            "amounts",
                            form.data.mode === "fixed"
                                ? "Fixed amount (KES)"
                                : "Suggested amounts, separated by commas",
                            <input {...bind("amounts")} />,
                        )}
                    {select("visibility", "Who can see it?", [
                        ["public", "Public"],
                        ["link", "Link only"],
                    ])}
                </Section>

                <div className="flex items-center justify-between">
                    <Link
                        href="/fund"
                        className="text-sm font-medium text-gray-500"
                    >
                        Cancel
                    </Link>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? "Saving…" : "Save campaign"}
                    </Button>
                </div>
            </form>
        </>
    );
}

CampaignForm.layout = (page) => <AppLayout>{page}</AppLayout>;
