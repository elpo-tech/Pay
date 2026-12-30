import { Link, router, useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import {
    Pagination,
    Table,
    TableCard,
    TableToolbar,
    useTableQuery,
} from "@/components/shared/data-table";
import ShareLink from "@/components/shared/share-link";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";

const card =
    "rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-semibold text-gray-800 dark:text-white/90";
const money = (value) => `KES ${value.toLocaleString()}`;

export default function ViewCampaign({
    campaign,
    problems,
    needsReview,
    canEdit,
    isAdmin,
    donations,
    updates,
    filters,
}) {
    const apply = useTableQuery(`/fund/${campaign.id}`, filters);
    const update = useForm({ body: "" });
    const postUpdate = (e) => {
        e.preventDefault();
        update.post(`/fund/${campaign.id}/updates`, {
            preserveScroll: true,
            onSuccess: () => update.reset(),
        });
    };
    const reject = useForm({ note: "" });
    const post = (action) =>
        router.post(
            `/fund/${campaign.id}/${action}`,
            {},
            { preserveScroll: true },
        );
    const { status } = campaign;
    const percent = campaign.goal
        ? Math.min(100, (campaign.raised / campaign.goal) * 100)
        : 0;

    return (
        <>
            <PageMeta
                title={campaign.title}
                description="Manage your campaign"
            />
            <PageBreadcrumb pageTitle={campaign.title} />

            <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">
                <div className={`${card} space-y-4`}>
                    {campaign.cover && (
                        <img
                            src={campaign.cover}
                            alt=""
                            className="aspect-video w-full rounded-xl object-cover"
                        />
                    )}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className={`text-xl ${strong}`}>
                                {campaign.title}
                            </h2>
                            <p className={muted}>
                                {campaign.category} - {campaign.county} - For{" "}
                                {campaign.beneficiary_name}
                            </p>
                        </div>
                        {
                            //canEdit && (
                            <Link
                                href={`/fund/${campaign.id}/edit`}
                                className="text-sm font-medium text-brand-500"
                            >
                                Edit
                            </Link>
                            //)
                        }
                    </div>
                    <div>
                        <p className={`text-2xl ${strong}`}>
                            {money(campaign.raised)}
                        </p>
                        <p className={muted}>
                            {campaign.goal
                                ? `Raised of ${money(campaign.goal)}`
                                : "Raised"}{" "}
                            - {campaign.donors} Donations
                            {campaign.deadline &&
                                ` - Ends ${campaign.deadline}`}
                        </p>
                        {campaign.goal && (
                            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                                <div
                                    className="h-full rounded-full bg-brand-500"
                                    style={{ width: `${percent}%` }}
                                />
                            </div>
                        )}
                    </div>
                    <p className="text-sm whitespace-pre-line text-gray-700 dark:text-gray-300">
                        {campaign.story}
                    </p>
                </div>

                <div className="space-y-4">
                    <div className={`${card} space-y-3`}>
                        <h3 className={strong}>Share Campaign</h3>
                        {status === "published" ? (
                            <ShareLink
                                link={campaign.link}
                                title={campaign.title}
                            />
                        ) : (
                            <p className={muted}>
                                The Link Works Once The Campaign is Published.
                            </p>
                        )}
                    </div>
                    <div className={`${card} space-y-2`}>
                        <h3 className={strong}>Documents</h3>
                        {campaign.documents.length === 0 && (
                            <p className={muted}>None Uploaded.</p>
                        )}
                        {campaign.documents.map((name, i) =>
                            isAdmin ? (
                                <a
                                    key={i}
                                    href={`/fund/${campaign.id}/documents/${i}`}
                                    className="block text-sm break-all text-brand-500"
                                >
                                    {name}
                                </a>
                            ) : (
                                <p key={i} className={`${muted} break-all`}>
                                    {name}
                                </p>
                            ),
                        )}
                    </div>

                    <div className={`${card} space-y-3`}>
                        <h3 className={strong}>Publishing</h3>
                        <p className={`${muted} capitalize`}>
                            Status - {status.replace("_", " ")}
                        </p>
                        {status === "draft" && campaign.review_note && (
                            <p className="text-sm text-red-500">
                                Changes Needed: {campaign.review_note}
                            </p>
                        )}
                        {status === "draft" && (
                            <>
                                {problems.map((p) => (
                                    <p
                                        key={p}
                                        className="text-sm text-orange-500"
                                    >
                                        {p}
                                    </p>
                                ))}
                                <Button
                                    type="button"
                                    disabled={problems.length > 0}
                                    onClick={() => post("publish")}
                                >
                                    {needsReview
                                        ? "Submit for Approval"
                                        : "Publish Campaign"}
                                </Button>
                            </>
                        )}
                        {status === "published" && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                    window.confirm(
                                        "Close This Campaign? It stops Taking Donations.",
                                    ) && post("close")
                                }
                            >
                                Close Campaign
                            </Button>
                        )}
                        {isAdmin &&
                            ["pending_review", "published", "paused"].includes(
                                status,
                            ) && (
                                <div className="space-y-3 border-t border-gray-200 pt-3 dark:border-gray-800">
                                    <div className="flex flex-wrap gap-2">
                                        {status === "pending_review" && (
                                            <Button
                                                type="button"
                                                onClick={() => post("approve")}
                                            >
                                                Approve and Publish
                                            </Button>
                                        )}
                                        {status === "published" && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => post("pause")}
                                            >
                                                Pause
                                            </Button>
                                        )}
                                        {status === "paused" && (
                                            <Button
                                                type="button"
                                                onClick={() => post("resume")}
                                            >
                                                Resume
                                            </Button>
                                        )}
                                    </div>
                                    <textarea
                                        rows={2}
                                        placeholder="Reason for sending back"
                                        aria-label="Reason"
                                        className="w-full rounded-[10px] border border-gray-300 bg-white p-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                                        value={reject.data.note}
                                        onChange={(e) =>
                                            reject.setData(
                                                "note",
                                                e.target.value,
                                            )
                                        }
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
                                                `/fund/${campaign.id}/reject`,
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        Send back
                                    </Button>
                                </div>
                            )}
                    </div>
                </div>
            </div>

            <div className="mt-6 space-y-6">
                {["published", "closed"].includes(status) && (
                    <div className={`${card} space-y-3`}>
                        <h3 className={strong}>Updates For Donors</h3>
                        <form onSubmit={postUpdate} className="space-y-3">
                            <textarea
                                rows={3}
                                aria-label="New update"
                                placeholder="How is it going?"
                                value={update.data.body}
                                onChange={(e) =>
                                    update.setData("body", e.target.value)
                                }
                                className="w-full rounded-[10px] border border-gray-300 bg-white p-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                            />
                            {update.errors.body && (
                                <p className="text-sm text-red-500">
                                    {update.errors.body}
                                </p>
                            )}
                            <Button type="submit" disabled={update.processing}>
                                Post Update
                            </Button>
                        </form>
                        {updates.map((u) => (
                            <p
                                key={u.id}
                                className={`${muted} whitespace-pre-line`}
                            >
                                {u.body}
                            </p>
                        ))}
                    </div>
                )}

                <TableCard
                    title="Donations"
                    text="Phone Numbers Are Partly Hidden to Protect Donors."
                >
                    <TableToolbar
                        filters={filters}
                        apply={apply}
                        placeholder="Search Name or M-Pesa Code"
                    />
                    <Table
                        filters={filters}
                        apply={apply}
                        rows={donations.data}
                        empty="No Donations to Show."
                        columns={[
                            ["Date"],
                            ["Name", "name"],
                            ["Phone"],
                            ["Amount", "amount"],
                            ["Message"],
                        ]}
                    >
                        {donations.data.map((d) => (
                            <tr key={d.id}>
                                <td className="px-5 py-4 whitespace-nowrap">
                                    {d.date}
                                </td>
                                <td className="px-5 py-4">{d.name}</td>
                                <td className="px-5 py-4 whitespace-nowrap">
                                    {d.phone}
                                </td>
                                <td className="px-5 py-4 whitespace-nowrap">
                                    {money(d.amount)}
                                </td>
                                <td className="px-5 py-4">
                                    {d.message ?? "—"}
                                </td>
                            </tr>
                        ))}
                    </Table>
                    <Pagination page={donations} />
                </TableCard>
            </div>
        </>
    );
}

ViewCampaign.layout = (page) => <AppLayout>{page}</AppLayout>;
