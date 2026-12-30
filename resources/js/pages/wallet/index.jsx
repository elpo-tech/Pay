import { useForm } from "@inertiajs/react";
import { FaHourglassHalf, FaMoneyBillWave } from "react-icons/fa6";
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

const card =
    "rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-semibold text-gray-800 dark:text-white/90";
const money = (value) => `KES ${value.toLocaleString()}`;
const colors = {
    paid: "text-green-600",
    rejected: "text-red-500",
    requested: "text-orange-500",
};

function Request({ request }) {
    const paid = useForm({ mpesa_receipt: "" });
    const reject = useForm({ note: "" });
    const submit = (form, action) => (e) => {
        e.preventDefault();
        form.post(`/payouts/${request.id}/${action}`, { preserveScroll: true });
    };

    return (
        <div className="space-y-3 py-4">
            <p className={strong}>
                {money(request.amount)} To {request.phone}
            </p>
            <p className={muted}>
                {request.organizer} · ID Name: {request.idName ?? "None"} ·{" "}
                {request.date}
            </p>
            {[
                [paid, "paid", "mpesa_receipt", "M-Pesa Code", "Mark As Paid"],
                [reject, "reject", "note", "Reason", "Reject"],
            ].map(([form, action, name, placeholder, label]) => (
                <form key={action} onSubmit={submit(form, action)}>
                    <div className="flex gap-2">
                        <Input
                            placeholder={placeholder}
                            aria-label={placeholder}
                            value={form.data[name]}
                            onChange={(e) => form.setData(name, e.target.value)}
                        />
                        <Button
                            type="submit"
                            variant={action === "paid" ? "default" : "outline"}
                            disabled={form.processing}
                        >
                            {label}
                        </Button>
                    </div>
                    {form.errors[name] && (
                        <p className="mt-1 text-sm text-red-500">
                            {form.errors[name]}
                        </p>
                    )}
                </form>
            ))}
        </div>
    );
}

export default function Wallet({
    balance,
    minimum,
    phone,
    ready,
    payouts,
    requests,
    filters,
}) {
    const apply = useTableQuery("/wallet", filters);
    const form = useForm({ amount: "" });

    const withdraw = (e) => {
        e.preventDefault();
        form.post("/wallet/withdraw", {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <>
            <PageMeta title="Wallet" description="Your Earnings And Payouts" />
            <PageBreadcrumb pageTitle="Wallet" />

            <div className="space-y-6">
                {requests && (
                    <section className={card}>
                        <h2 className={strong}>Payout Requests To Handle</h2>
                        <p className={muted}>
                            Send The Money, Check The M-Pesa Name Matches The ID
                            Name, Then Enter The Code.
                        </p>
                        <div className="divide-y divide-gray-200 dark:divide-gray-800">
                            {requests.map((r) => (
                                <Request key={r.id} request={r} />
                            ))}
                        </div>
                        {requests.length === 0 && (
                            <p className={`mt-3 ${muted}`}>Nothing Waiting.</p>
                        )}
                    </section>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <StatCard
                        icon={FaMoneyBillWave}
                        tone="green"
                        label="Available"
                        value={money(balance.available)}
                        help="Ready To Withdraw"
                    />
                    <StatCard
                        icon={FaHourglassHalf}
                        tone="orange"
                        label="Pending"
                        value={money(balance.pending)}
                        help="Released 24 Hours After The Event Ends"
                    />
                </div>

                <section className={card}>
                    <h2 className={`mb-3 ${strong}`}>Withdraw To M-Pesa</h2>
                    {!ready ? (
                        <p className={muted}>
                            Verify Your Phone And Identity On Your{" "}
                            <a href="/profile" className="text-brand-500">
                                Profile
                            </a>{" "}
                            First.
                        </p>
                    ) : (
                        <form
                            onSubmit={withdraw}
                            className="max-w-md space-y-3"
                        >
                            <p className={muted}>
                                Money Goes To {phone}. Minimum {money(minimum)}.
                            </p>
                            <div className="flex gap-2">
                                <Input
                                    type="number"
                                    min={minimum}
                                    step="1"
                                    placeholder="Amount In KES"
                                    aria-label="Amount In KES"
                                    value={form.data.amount}
                                    onChange={(e) =>
                                        form.setData("amount", e.target.value)
                                    }
                                />
                                <Button
                                    type="submit"
                                    disabled={
                                        form.processing ||
                                        balance.available < minimum
                                    }
                                >
                                    Request
                                </Button>
                            </div>
                            {form.errors.amount && (
                                <p className="text-sm text-red-500">
                                    {form.errors.amount}
                                </p>
                            )}
                        </form>
                    )}
                </section>

                <TableCard
                    title="Withdrawal History"
                    text="Every Payout You Have Requested."
                >
                    <TableToolbar
                        filters={filters}
                        apply={apply}
                        placeholder="Search M-Pesa Code Or Reason"
                        selects={[
                            {
                                name: "status",
                                label: "All Statuses",
                                options: [
                                    ["requested", "Requested"],
                                    ["paid", "Paid"],
                                    ["rejected", "Rejected"],
                                ],
                            },
                        ]}
                    />
                    <Table
                        filters={filters}
                        apply={apply}
                        rows={payouts.data}
                        columns={[
                            ["Date", "date"],
                            ["Amount", "amount"],
                            ["Status", "status"],
                            ["Code Or Reason"],
                        ]}
                        empty={
                            filters.search || filters.status
                                ? "No Withdrawals Match Your Search."
                                : "No Withdrawals Yet."
                        }
                    >
                        {payouts.data.map((p) => (
                            <tr key={p.id}>
                                <td className="px-5 py-4 whitespace-nowrap">
                                    {p.date}
                                </td>
                                <td className="px-5 py-4 font-medium text-gray-800 dark:text-white/90">
                                    {money(p.amount)}
                                </td>
                                <td
                                    className={`px-5 py-4 font-medium capitalize ${colors[p.status]}`}
                                >
                                    {p.status}
                                </td>
                                <td className="px-5 py-4">{p.detail ?? "—"}</td>
                            </tr>
                        ))}
                    </Table>
                    <Pagination page={payouts} />
                </TableCard>
            </div>
        </>
    );
}

Wallet.layout = (page) => <AppLayout>{page}</AppLayout>;
