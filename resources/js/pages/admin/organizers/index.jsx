import { useState } from "react";
import { router } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { Pagination, Table, TableCard, TableToolbar, useTableQuery } from "@/components/shared/data-table";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import StatCard from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircleIcon, UserCircleIcon, UsersIcon } from "@/icons";

const cell = "px-5 py-4 whitespace-nowrap";
const strong = "font-medium text-gray-800 dark:text-white/90";
const money = (value) => `KES ${value.toLocaleString()}`;

function Badge({ ok, children }) {
  const color = ok
    ? "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-400"
    : "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap capitalize ${color}`}>{children}</span>;
}

function Details({ user, onClose }) {
  const active = user.status === "active";
  const rows = [
    ["Email", user.email], ["Phone", user.phone], ["Phone verified", user.phoneVerified ? "Yes" : "No"],
    ["Signs in with", user.signin], ["KYC level", user.kyc], ["Name on ID", user.idName], ["ID number", user.idNumber],
    ["Events", user.events], ["Contests", user.contests], ["Campaigns", user.campaigns],
    ["Total sales", money(user.sales)], ["Commission earned", money(user.commission)], ["Paid out", money(user.paidOut)],
    ["Joined", user.joined], ["Last seen", user.lastSeen],
  ];

  const toggle = () => {
    if (!window.confirm(`${active ? "Suspend" : "Activate"} ${user.name}?`)) return;
    router.post(`/admin/organizers/${user.id}/status`, { status: active ? "suspended" : "active" }, { preserveScroll: true, onSuccess: onClose });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{user.name}</DialogTitle>
        </DialogHeader>
        <dl className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-gray-500">{label}</dt>
              <dd className={`${strong} text-right break-all`}>{value ?? "—"}</dd>
            </div>
          ))}
        </dl>
        <Button type="button" variant={active ? "outline" : "default"} onClick={toggle}>
          {active ? "Suspend account" : "Activate account"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export default function Organizers({ organizers, filters, totals }) {
  const apply = useTableQuery("/admin/organizers", filters);
  const [selected, setSelected] = useState(null);
  const query = new URLSearchParams(filters).toString();

  return (
    <>
      <PageMeta title="Organizers" description="All organizers" />
      <PageBreadcrumb pageTitle="Organizers" />

      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={UsersIcon} label="Organizers" value={totals.all} />
          <StatCard icon={CheckCircleIcon} tone="green" label="ID submitted" value={totals.verified} />
          <StatCard icon={UserCircleIcon} tone="orange" label="Suspended" value={totals.suspended} />
        </div>

        <TableCard title="All organizers" text="Click View for everything about an account."
          action={<a href={`/admin/organizers.csv?${query}`} className="text-sm font-medium text-brand-500">Download CSV</a>}>
          <TableToolbar filters={filters} apply={apply} placeholder="Search name, email or phone"
            selects={[
              { name: "status", label: "Any status", options: [["active", "Active"], ["suspended", "Suspended"]] },
              { name: "kyc", label: "Any KYC", options: [["yes", "ID submitted"], ["no", "Not submitted"]] },
              { name: "phone", label: "Any phone", options: [["yes", "Verified"], ["no", "Not verified"]] },
              { name: "signin", label: "Any sign-in", options: [["google", "Google"], ["password", "Password"]] },
            ]} />
          <Table filters={filters} apply={apply} rows={organizers.data} empty="No organizers match."
            columns={[["Organizer", "name"], ["Phone"], ["KYC"], ["Events / Contests / Campaigns"], ["Sales", "sales"], ["Status"], ["Joined", "joined"], [""]]}>
            {organizers.data.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-4">
                  <p className={strong}>{u.name}</p>
                  <p className="text-gray-500">{u.email}</p>
                </td>
                <td className={cell}>{u.phone ?? "—"} {u.phone && !u.phoneVerified && <Badge>Unverified</Badge>}</td>
                <td className={cell}><Badge ok={u.kyc >= 1}>Level {u.kyc}</Badge></td>
                <td className={cell}>{u.events} / {u.contests} / {u.campaigns}</td>
                <td className={`${cell} ${strong}`}>{money(u.sales)}</td>
                <td className={cell}><Badge ok={u.status === "active"}>{u.status}</Badge></td>
                <td className={cell}>{u.joined}</td>
                <td className={cell}><button type="button" className="font-medium text-brand-500" onClick={() => setSelected(u)}>View</button></td>
              </tr>
            ))}
          </Table>
          <Pagination page={organizers} />
        </TableCard>
      </div>

      {selected && <Details user={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

Organizers.layout = (page) => <AppLayout>{page}</AppLayout>;
