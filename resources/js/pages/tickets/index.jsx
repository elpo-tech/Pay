import { useState } from "react";
import {
    Pagination,
    Table,
    TableCard,
    TableToolbar,
    useTableQuery,
} from "@/components/shared/data-table";
import { Link, useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-medium text-gray-800 dark:text-white/90";
const primary =
    "inline-flex items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600";

const statusColors = {
    published:
        "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-400",
    pending_review:
        "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
    paused: "bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400",
    cancelled: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
    draft: "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300",
};

const actions = {
    delete: {
        title: "Delete event",
        button: "Delete",
        text: "It will be removed from your list.",
    },
    pause: {
        title: "Pause event",
        button: "Pause",
        text: "It stops being available until you resume it.",
    },
    resume: {
        title: "Resume event",
        button: "Resume",
        text: "It will be published again.",
    },
    reject: {
        title: "Send back to organizer",
        button: "Send back",
        text: "It will be unpublished until changes are approved.",
    },
};

function ConfirmDialog({ action, event, onClose }) {
    const form = useForm({ note: "" });
    const info = actions[action];

    const run = (e) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (action === "delete") form.delete(`/tickets/${event.id}`, options);
        else form.post(`/tickets/${event.id}/${action}`, options);
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{info.title}</DialogTitle>
                </DialogHeader>
                <form onSubmit={run} className="space-y-4">
                    <p className={muted}>
                        <span className={strong}>{event.title}</span>:{" "}
                        {info.text}
                    </p>
                    {action === "reject" && (
                        <label className="block">
                            <span className={`mb-1.5 block ${muted}`}>
                                Reason
                            </span>
                            <textarea
                                rows={4}
                                value={form.data.note}
                                onChange={(e) =>
                                    form.setData("note", e.target.value)
                                }
                                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                            />
                            {form.errors.note && (
                                <span className="text-sm text-red-500">
                                    {form.errors.note}
                                </span>
                            )}
                        </label>
                    )}
                    <div className="flex justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {info.button}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function Tickets({ events, totals, isAdmin, filters }) {
    const apply = useTableQuery("/tickets", filters);
    const [pending, setPending] = useState(null); // { action, event }
    const ask = (action, event, label, color = "text-gray-500") => (
        <button
            type="button"
            className={`font-medium ${color}`}
            onClick={() => setPending({ action, event })}
        >
            {label}
        </button>
    );
    const columns = [
        ["Event", "title"],
        ...(isAdmin ? [["Organizer"]] : []),
        ["Date", "date"],
        ["Status", "status"],
        ["Sold", "sold"],
        ["Revenue"],
        ["Actions"],
    ];

    return (
        <>
            <PageMeta title="Tickets" description="Your events" />
            <PageBreadcrumb pageTitle="Tickets" />

            <TableCard
                title={isAdmin ? "All events" : "My events"}
                text={`${totals.events} ${totals.events === 1 ? "event" : "events"} | ${totals.published} published`}
                action={
                    <Link href="/tickets/create" className={primary}>
                        ✚ Create event
                    </Link>
                }
            >
                <TableToolbar
                    filters={filters}
                    apply={apply}
                    placeholder={
                        isAdmin
                            ? "Search event, venue or organizer"
                            : "Search event or venue"
                    }
                    selects={[
                        {
                            name: "status",
                            label: "All statuses",
                            options: [
                                ["draft", "Draft"],
                                ["pending_review", "Pending review"],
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
                    rows={events.data}
                    empty={
                        totals.events
                            ? "No events match your search."
                            : "No events yet. Create your first one."
                    }
                >
                    {events.data.map((event) => (
                        <tr key={event.id}>
                            <td className="px-5 py-4">
                                <p className={strong}>{event.title}</p>
                                <p className={muted}>
                                    {event.venue ?? "No venue yet"}
                                    {event.visibility === "link" &&
                                        " · Link only"}
                                </p>
                            </td>
                            {isAdmin && (
                                <td className="px-5 py-4">{event.organizer}</td>
                            )}
                            <td className="px-5 py-4 whitespace-nowrap">
                                {event.date ?? "—"}
                            </td>
                            <td className="px-5 py-4">
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap capitalize ${statusColors[event.status] ?? statusColors.draft}`}
                                >
                                    {event.status.replace("_", " ")}
                                </span>
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                                {event.sold} / {event.quantity}
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                                KES {event.revenue.toLocaleString()}
                            </td>
                            <td className="px-5 py-4">
                                <div className="flex justify-end gap-3 whitespace-nowrap">
                                    <Link
                                        href={`/tickets/${event.id}`}
                                        className="font-medium text-brand-500"
                                    >
                                        View
                                    </Link>
                                    {isAdmin &&
                                        event.status === "published" &&
                                        ask("pause", event, "Pause")}
                                    {isAdmin &&
                                        event.status === "paused" &&
                                        ask("resume", event, "Resume")}
                                    {isAdmin &&
                                        [
                                            "pending_review",
                                            "published",
                                            "paused",
                                        ].includes(event.status) &&
                                        ask(
                                            "reject",
                                            event,
                                            "Reject",
                                            "text-orange-500",
                                        )}
                                    {event.canDelete &&
                                        ask(
                                            "delete",
                                            event,
                                            "Delete",
                                            "text-red-500",
                                        )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </Table>
                <Pagination page={events} />
            </TableCard>

            {pending && (
                <ConfirmDialog {...pending} onClose={() => setPending(null)} />
            )}
        </>
    );
}

Tickets.layout = (page) => <AppLayout>{page}</AppLayout>;
