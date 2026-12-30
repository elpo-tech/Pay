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

const primary =
    "rounded-lg bg-brand-500 rounded-full! px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600";
const cell = "px-5 py-4 whitespace-nowrap";

export default function Contests({ contests, filters, total, isAdmin }) {
    const apply = useTableQuery("/vote", filters);
    const columns = [
        ["Contest", "title"],
        ...(isAdmin ? [["Organizer"]] : []),
        ["Voting"],
        ["Closes", "closes"],
        ["Status", "status"],
        ["Nominees"],
        ["Votes", "votes"],
        ["Actions"],
    ];

    const remove = (contest) => {
        if (window.confirm(`Delete "${contest.title}"?`))
            router.delete(`/vote/${contest.id}`, { preserveScroll: true });
    };

    return (
        <>
            <PageMeta title="Vote" description="Your Voting Contests" />
            <PageBreadcrumb pageTitle="Vote" />

            <TableCard
                title={isAdmin ? "All Contests" : "My Contests"}
                text={`${total} ${total === 1 ? "Contest" : "Contests"}`}
                action={
                    <Link href="/vote/create" className={primary}>
                        ✚ Create Contest
                    </Link>
                }
            >
                <TableToolbar
                    filters={filters}
                    apply={apply}
                    placeholder={
                        isAdmin
                            ? "Search Contest Or Organizer"
                            : "Search Contest"
                    }
                    selects={[
                        {
                            name: "status",
                            label: "All Statuses",
                            options: [
                                ["draft", "Draft"],
                                ["pending_review", "Pending Review"],
                                ["published", "Published"],
                                ["paused", "Paused"],
                            ],
                        },
                    ]}
                />
                <Table
                    columns={columns}
                    filters={filters}
                    apply={apply}
                    rows={contests.data}
                    empty={
                        total
                            ? "No Contests Match Your Search."
                            : "No Contests Yet. Create Your First One."
                    }
                >
                    {contests.data.map((c) => (
                        <tr key={c.id}>
                            <td className="px-5 py-4 font-medium text-gray-800 dark:text-white/90">
                                {c.title}
                            </td>
                            {isAdmin && <td className={cell}>{c.organizer}</td>}
                            <td className={`${cell} capitalize`}>
                                {c.mode}
                                {c.price > 0 && ` - KES ${c.price}`}
                            </td>
                            <td className={cell}>{c.closes}</td>
                            <td className={`${cell} capitalize`}>
                                {c.status.replace("_", " ")}
                            </td>
                            <td className={cell}>{c.nominees}</td>
                            <td className={cell}>{c.votes.toLocaleString()}</td>
                            <td className={cell}>
                                <span className="flex gap-3 font-medium">
                                    <Link
                                        href={`/vote/${c.id}`}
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
                <Pagination page={contests} />
            </TableCard>
        </>
    );
}

Contests.layout = (page) => <AppLayout>{page}</AppLayout>;
