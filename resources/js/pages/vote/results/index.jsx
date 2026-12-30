import { useState } from "react";
import { Link, router, useForm } from "@inertiajs/react";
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
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CheckCircleIcon, DollarIcon, UserCircleIcon } from "@/icons";

const card =
    "rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-semibold text-gray-800 dark:text-white/90";
const cell = "px-5 py-4 whitespace-nowrap";

function VoidDialog({ contestId, vote, onClose }) {
    const form = useForm({ reason: "" });
    const submit = (e) => {
        e.preventDefault();
        form.post(`/vote/${contestId}/votes/${vote.id}/void`, {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Void {vote.quantity} Vote(s)</DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-4">
                    <p className={muted}>
                        {vote.nominee}. This Cannot Be Undone.
                    </p>
                    <Input
                        placeholder="Reason"
                        aria-label="Reason"
                        value={form.data.reason}
                        onChange={(e) => form.setData("reason", e.target.value)}
                    />
                    {form.errors.reason && (
                        <p className="text-sm text-red-500">
                            {form.errors.reason}
                        </p>
                    )}
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={form.processing}
                    >
                        Void Vote
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function Results({
    contest,
    categories,
    log,
    filters,
    isAdmin,
}) {
    const apply = useTableQuery(`/vote/${contest.id}/results`, filters);
    const [voiding, setVoiding] = useState(null);
    const nominees = categories.flatMap((c) => c.nominees);
    const total = nominees.reduce((n, x) => n + x.votes, 0);
    const canVoid = isAdmin && !contest.finalized;

    const finalize = () => {
        if (
            window.confirm(
                "Publish Final Results? They Cannot Be Changed Afterwards.",
            )
        ) {
            router.post(
                `/vote/${contest.id}/finalize`,
                {},
                { preserveScroll: true },
            );
        }
    };

    return (
        <>
            <PageMeta title="Results" description="Contest Results" />
            <PageBreadcrumb pageTitle="Results" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className={`text-xl ${strong}`}>{contest.title}</h2>
                        <p className={muted}>
                            {contest.finalized
                                ? "Final Results"
                                : contest.closed
                                  ? "Voting Closed, Not Yet Final"
                                  : "Live Results"}
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link
                            href={`/vote/${contest.id}`}
                            className="text-sm font-medium text-gray-500"
                        >
                            ← Contest
                        </Link>
                        <a
                            href={`/vote/${contest.id}/results.csv`}
                            className="text-sm font-medium text-brand-500"
                        >
                            Download CSV
                        </a>
                        {contest.closed && !contest.finalized && (
                            <Button type="button" onClick={finalize}>
                                Publish Final Results
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard
                        icon={CheckCircleIcon}
                        tone="green"
                        label="Total Votes"
                        value={total.toLocaleString()}
                    />
                    <StatCard
                        icon={UserCircleIcon}
                        label="Nominees"
                        value={nominees.length}
                    />
                    <StatCard
                        icon={DollarIcon}
                        tone="purple"
                        label="Categories"
                        value={categories.length}
                    />
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    {categories.map((category) => {
                        const top = Math.max(
                            1,
                            ...category.nominees.map((n) => n.votes),
                        );
                        return (
                            <section
                                key={category.id}
                                className={`${card} space-y-4`}
                            >
                                <h3 className={strong}>{category.name}</h3>
                                {category.nominees.map((n) => (
                                    <div key={n.id}>
                                        <div className="mb-1.5 flex justify-between gap-3 text-sm">
                                            <span className={strong}>
                                                #{n.rank} {n.name}{" "}
                                                <span className={muted}>
                                                    {n.code}
                                                </span>
                                            </span>
                                            <span className={muted}>
                                                {n.votes.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                                            <div
                                                className="h-full rounded-full bg-brand-500"
                                                style={{
                                                    width: `${(n.votes / top) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </section>
                        );
                    })}
                </div>

                <TableCard
                    title="Vote Log"
                    text="Every Vote, Including Removed Ones."
                >
                    <TableToolbar
                        filters={filters}
                        apply={apply}
                        placeholder="Search Nominee, Code Or Last Digits Of Phone"
                        selects={[
                            {
                                name: "type",
                                label: "All Votes",
                                options: [
                                    ["paid", "Paid"],
                                    ["free", "Free"],
                                    ["voided", "Voided"],
                                ],
                            },
                        ]}
                    />
                    <Table
                        filters={filters}
                        apply={apply}
                        rows={log.data}
                        empty="No Votes To Show."
                        columns={[
                            ["Date"],
                            ["Nominee", "nominee"],
                            ["Phone"],
                            ["Type"],
                            ["Votes", "votes"],
                            ["Status"],
                        ]}
                    >
                        {log.data.map((v) => (
                            <tr key={v.id}>
                                <td className={cell}>{v.date}</td>
                                <td className={cell}>{v.nominee}</td>
                                <td className={cell}>{v.phone}</td>
                                <td className={`${cell} capitalize`}>
                                    {v.type}
                                </td>
                                <td className={cell}>{v.quantity}</td>
                                <td className={cell}>
                                    {v.voided ? (
                                        <span className="text-red-500">
                                            Voided: {v.voided}
                                        </span>
                                    ) : canVoid ? (
                                        <button
                                            type="button"
                                            className="font-medium text-red-500"
                                            onClick={() => setVoiding(v)}
                                        >
                                            Void
                                        </button>
                                    ) : (
                                        "Counted"
                                    )}
                                </td>
                            </tr>
                        ))}
                    </Table>
                    <Pagination page={log} />
                </TableCard>
            </div>

            {voiding && (
                <VoidDialog
                    contestId={contest.id}
                    vote={voiding}
                    onClose={() => setVoiding(null)}
                />
            )}
        </>
    );
}

Results.layout = (page) => <AppLayout>{page}</AppLayout>;
