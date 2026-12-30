import { Link, router } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import {
    Pagination,
    Table,
    TableCard,
    TableToolbar,
    useTableQuery,
} from "@/components/shared/data-table";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import StatCard from "@/components/shared/stat-card";
import { CheckCircleIcon, DollarIcon, UserCircleIcon } from "@/icons";

const primary =
    "rounded-lg bg-brand-500 rounded-full! px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600";
const cell = "px-5 py-4 whitespace-nowrap";
const money = (value) => `KES ${value.toLocaleString()}`;

export default function Fund({ campaigns, filters, totals, isAdmin }) {
    const apply = useTableQuery("/fund", filters);
    const columns = [
        ["Campaign", "title"],
        ...(isAdmin ? [["Organizer"]] : []),
        ["Raised", "raised"],
        ["Donors"],
        ["Deadline", "deadline"],
        ["Status", "status"],
        ["Actions"],
    ];

    const remove = (c) => {
        if (window.confirm(`Delete "${c.title}"?`))
            router.delete(`/fund/${c.id}`, { preserveScroll: true });
    };

    return (
        <>
            <PageMeta title="Fund" description="Your Campaigns" />
            <PageBreadcrumb pageTitle="Fund" />

            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard
                        icon={CheckCircleIcon}
                        label="Campaigns"
                        value={totals.count}
                    />
                    <StatCard
                        icon={DollarIcon}
                        tone="green"
                        label="Raised"
                        value={money(totals.raised)}
                    />
                    <StatCard
                        icon={UserCircleIcon}
                        tone="purple"
                        label="Donations"
                        value={totals.donors}
                    />
                </div>

                <TableCard
                    title={isAdmin ? "All Campaigns" : "My Campaigns"}
                    text="Raise Money For A Cause."
                    action={
                        <Link href="/fund/create" className={primary}>
                            ✚ Start Campaign
                        </Link>
                    }
                >
                    <TableToolbar
                        filters={filters}
                        apply={apply}
                        placeholder="Search Campaign Or Beneficiary"
                        selects={[
                            {
                                name: "status",
                                label: "All Statuses",
                                options: [
                                    ["draft", "Draft"],
                                    ["pending_review", "Pending Review"],
                                    ["published", "Published"],
                                    ["paused", "Paused"],
                                    ["closed", "Closed"],
                                ],
                            },
                        ]}
                    />
                    <Table
                        columns={columns}
                        filters={filters}
                        apply={apply}
                        rows={campaigns.data}
                        empty={
                            totals.count
                                ? "No Campaigns Match Your Search."
                                : "No Campaigns Yet. Start Your First One."
                        }
                    >
                        {campaigns.data.map((c) => (
                            <tr key={c.id}>
                                <td className="px-5 py-4">
                                    <p className="font-medium text-gray-800 dark:text-white/90">
                                        {c.title}
                                    </p>
                                    <p className="text-gray-500">
                                        {c.category}
                                    </p>
                                </td>
                                {isAdmin && (
                                    <td className={cell}>{c.organizer}</td>
                                )}
                                <td className={cell}>
                                    {money(c.raised)}
                                    {c.goal && ` Of ${money(c.goal)}`}
                                </td>
                                <td className={cell}>{c.donors}</td>
                                <td className={cell}>
                                    {c.deadline ?? "No Deadline"}
                                </td>
                                <td className={`${cell} capitalize`}>
                                    {c.status.replace("_", " ")}
                                </td>
                                <td className={cell}>
                                    <span className="flex gap-3 font-medium">
                                        <Link
                                            href={`/fund/${c.id}`}
                                            className="text-brand-500"
                                        >
                                            View
                                        </Link>
                                        {c.canDelete && (
                                            <button
                                                type="button"
                                                className="text-red-500"
                                                onClick={() => remove(c)}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </Table>
                    <Pagination page={campaigns} />
                </TableCard>
            </div>
        </>
    );
}

Fund.layout = (page) => <AppLayout>{page}</AppLayout>;
