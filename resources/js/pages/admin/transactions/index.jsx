import { useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { Pagination, Table, TableCard, TableToolbar, useTableQuery } from "@/components/shared/data-table";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import StatCard from "@/components/shared/stat-card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircleIcon, DollarIcon, UsersIcon } from "@/icons";

const cell = "px-5 py-4 whitespace-nowrap";
const strong = "font-medium text-gray-800 dark:text-white/90";
const money = (value) => `KES ${value.toLocaleString()}`;
const colors = { paid: "text-green-600", pending: "text-orange-500", late: "text-orange-500" };

function Details({ row, onClose }) {
  const rows = [
    ["Order", `#${row.id}`], ["Date", row.date], ["Payer", row.name], ["Phone", row.phone], ["Email", row.email],
    ["Product", row.product], ["Item", row.item], ["Organizer", row.organizer], ["Total", money(row.total)],
    ["Commission", money(row.commission)], ["Organizer's share", money(row.net)], ["Status", row.status],
    ["M-Pesa code", row.receipt], ["Checkout ID", row.checkoutId], ["Failure reason", row.reason], ["Message", row.message],
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Transaction #{row.id}</DialogTitle>
        </DialogHeader>
        <dl className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-gray-500">{label}</dt>
              <dd className={`${strong} text-right break-all`}>{value || "—"}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}

export default function Transactions({ transactions, filters, totals }) {
  const apply = useTableQuery("/admin/transactions", filters);
  const [selected, setSelected] = useState(null);
  const query = new URLSearchParams(filters).toString();

  return (
    <>
      <PageMeta title="Transactions" description="All transactions" />
      <PageBreadcrumb pageTitle="Transactions" />

      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={CheckCircleIcon} label="Paid transactions" value={totals.count.toLocaleString()} />
          <StatCard icon={DollarIcon} tone="green" label="Total paid" value={money(totals.sales)} />
          <StatCard icon={UsersIcon} tone="purple" label="Commission" value={money(totals.commission)} />
        </div>

        <TableCard title="All transactions" text="The totals above follow your filters."
          action={<a href={`/admin/transactions.csv?${query}`} className="text-sm font-medium text-brand-500">Download CSV</a>}>
          <TableToolbar filters={filters} apply={apply} placeholder="Search payer, phone, M-Pesa code, item or organizer"
            selects={[
              { name: "product", label: "All products", options: [["tickets", "Tickets"], ["vote", "Vote"], ["fund", "Fund"]] },
              { name: "status", label: "Any status", options: ["paid", "pending", "failed", "cancelled", "expired", "late"].map((s) => [s, s[0].toUpperCase() + s.slice(1)]) },
            ]} />
          <div className="flex flex-wrap gap-3 px-5 pb-5 text-sm text-gray-500">
            {[["from", "From"], ["to", "To"]].map(([name, label]) => (
              <label key={name} className="flex items-center gap-2">
                {label}
                <input type="date" value={filters[name] ?? ""} onChange={(e) => apply({ [name]: e.target.value })}
                  className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:[color-scheme:dark]" />
              </label>
            ))}
          </div>
          <Table filters={filters} apply={apply} rows={transactions.data} empty="No transactions match."
            columns={[["Date", "date"], ["Payer"], ["Product / Item"], ["Organizer"], ["Total", "total"], ["Commission"], ["Status"], ["M-Pesa code"], [""]]}>
            {transactions.data.map((t) => (
              <tr key={t.id}>
                <td className={cell}>{t.date}</td>
                <td className={cell}><p className={strong}>{t.name}</p><p className="text-gray-500">{t.phone}</p></td>
                <td className="px-5 py-4"><p className={strong}>{t.item}</p><p className="text-gray-500">{t.product}</p></td>
                <td className={cell}>{t.organizer}</td>
                <td className={`${cell} ${strong}`}>{money(t.total)}</td>
                <td className={cell}>{money(t.commission)}</td>
                <td className={`${cell} font-medium capitalize ${colors[t.status] ?? "text-red-500"}`}>{t.status}</td>
                <td className={cell}>{t.receipt ?? "—"}</td>
                <td className={cell}><button type="button" className="font-medium text-brand-500" onClick={() => setSelected(t)}>View</button></td>
              </tr>
            ))}
          </Table>
          <Pagination page={transactions} />
        </TableCard>
      </div>

      {selected && <Details row={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

Transactions.layout = (page) => <AppLayout>{page}</AppLayout>;
