import { useState } from "react";
import { Link, router, useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Pagination,
    Table,
    TableCard,
    TableToolbar,
    useTableQuery,
} from "@/components/shared/data-table";
import StatCard from "@/components/shared/stat-card";
import { CheckCircleIcon, DollarIcon, TicketIcon } from "@/icons";
import ShareLink from "@/components/shared/share-link";

const card =
    "rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-semibold text-gray-800 dark:text-white/90";

function CopyLink({ link }) {
    const [copied, setCopied] = useState(false);
    const copy = () =>
        navigator.clipboard?.writeText(link).then(() => setCopied(true));

    return (
        <div className="flex flex-wrap items-center gap-3">
            <span className={`${muted} break-all`}>{link}</span>
            <button
                type="button"
                onClick={copy}
                className="text-sm font-medium text-brand-500"
            >
                {copied ? "Copied" : "Copy"}
            </button>
        </div>
    );
}

export default function ViewEvent({
    event,
    types,
    checkedIn,
    expected,
    attendees,
    staff,
    filters,
}) {
    const apply = useTableQuery(`/tickets/${event.id}`, filters);
    const [tab, setTab] = useState(
        Object.keys(filters).length || attendees.current_page > 1
            ? "Attendees"
            : "Overview",
    );
    const form = useForm({ name: "", phone: "" });
    const sold = types.reduce((n, t) => n + t.sold, 0);
    const revenue = types.reduce((n, t) => n + t.revenue, 0);

    const addStaff = (e) => {
        e.preventDefault();
        form.post(`/tickets/${event.id}/staff`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <>
            <PageMeta title={event.title} description="Manage Your Event" />
            <PageBreadcrumb pageTitle={event.title} />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                    {["Overview", "Attendees", "Gate Staff"].map((name) => (
                        <button
                            key={name}
                            type="button"
                            onClick={() => setTab(name)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === name ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-300"}`}
                        >
                            {name}
                        </button>
                    ))}
                </div>
                <Link
                    href={`/tickets/${event.id}/edit`}
                    className="text-sm font-medium text-brand-500"
                >
                    Edit Event
                </Link>
            </div>

            {tab === "Overview" && (
                <div className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard
                            icon={TicketIcon}
                            label="Tickets Sold"
                            value={sold}
                        />
                        <StatCard
                            icon={DollarIcon}
                            tone="green"
                            label="Ticket Value"
                            value={`KES ${revenue.toLocaleString()}`}
                        />
                        <StatCard
                            icon={CheckCircleIcon}
                            tone="purple"
                            label="Checked In"
                            value={`${checkedIn} / ${expected}`}
                        />
                    </div>
                    <div className={`${card} space-y-5`}>
                        <h3 className={strong}>Sales By Ticket Type</h3>
                        {types.map((t) => (
                            <div key={t.name}>
                                <div className="mb-2 flex justify-between gap-4">
                                    <span className={strong}>{t.name}</span>
                                    <span className={muted}>
                                        {t.sold} Of {t.quantity} Sold
                                    </span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                                    <div
                                        className="h-full rounded-full bg-brand-500"
                                        style={{
                                            width: `${Math.min(100, (t.sold / t.quantity) * 100)}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className={card}>
                        <p className={`mb-1 ${strong}`}>Share Your Event</p>
                        {event.status === "published" ? (
                            <ShareLink link={event.link} title={event.title} />
                        ) : (
                            <p className={muted}>
                                The Link Works Once The Event Is Published.
                            </p>
                        )}
                    </div>
                </div>
            )}

            {tab === "Attendees" && (
                <TableCard
                    title="Attendees"
                    text="Everyone Holding A Ticket For This Event."
                    action={
                        <a
                            href={`/tickets/${event.id}/attendees.csv`}
                            className="text-sm font-medium text-brand-500"
                        >
                            Download CSV
                        </a>
                    }
                >
                    <TableToolbar
                        filters={filters}
                        apply={apply}
                        placeholder="Search Name, Ticket Code Or Full Phone"
                        selects={[
                            {
                                name: "type",
                                label: "All Ticket Types",
                                options: types.map((t) => [
                                    String(t.id),
                                    t.name,
                                ]),
                            },
                            {
                                name: "checked",
                                label: "Everyone",
                                options: [
                                    ["yes", "Checked In"],
                                    ["no", "Not Checked In"],
                                ],
                            },
                        ]}
                    />
                    <Table
                        filters={filters}
                        apply={apply}
                        rows={attendees.data}
                        columns={[
                            ["Name", "name"],
                            ["Phone"],
                            ["Ticket", "type"],
                            ["Checked In", "checked"],
                        ]}
                        empty={
                            sold
                                ? "No Attendees Match Your Search."
                                : "Nobody Has A Ticket Yet."
                        }
                    >
                        {attendees.data.map((a) => (
                            <tr key={a.id}>
                                <td className="px-5 py-4 font-medium text-gray-800 dark:text-white/90">
                                    {a.name}
                                </td>
                                <td className="px-5 py-4">{a.phone}</td>
                                <td className="px-5 py-4">{a.type}</td>
                                <td className="px-5 py-4">
                                    {a.admitted} / {a.admits}
                                </td>
                            </tr>
                        ))}
                    </Table>
                    <Pagination page={attendees} />
                </TableCard>
            )}

            {tab === "Gate Staff" && (
                <div className="space-y-5">
                    <form
                        onSubmit={addStaff}
                        className={`${card} grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]`}
                    >
                        {[
                            ["name", "Name"],
                            ["phone", "Phone Number"],
                        ].map(([name, label]) => (
                            <div key={name}>
                                <Input
                                    placeholder={label}
                                    aria-label={label}
                                    value={form.data[name]}
                                    onChange={(e) =>
                                        form.setData(name, e.target.value)
                                    }
                                />
                                {form.errors[name] && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {form.errors[name]}
                                    </p>
                                )}
                            </div>
                        ))}
                        <Button type="submit" disabled={form.processing}>
                            Add Staff
                        </Button>
                    </form>
                    {staff.map((s) => (
                        <div key={s.id} className={`${card} space-y-2`}>
                            <div className="flex justify-between gap-4">
                                <p className={strong}>
                                    {s.name}{" "}
                                    <span className={muted}>{s.phone}</span>
                                </p>
                                <button
                                    type="button"
                                    className="text-sm text-red-500"
                                    onClick={() =>
                                        router.delete(
                                            `/tickets/${event.id}/staff/${s.id}`,
                                            { preserveScroll: true },
                                        )
                                    }
                                >
                                    Remove
                                </button>
                            </div>
                            <CopyLink link={s.link} />
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}

ViewEvent.layout = (page) => <AppLayout>{page}</AppLayout>;
