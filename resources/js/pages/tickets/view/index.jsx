import { useState } from "react";
import { Link, router, useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const card = "rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-semibold text-gray-800 dark:text-white/90";

function CopyLink({ link }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(link).then(() => setCopied(true));

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className={`${muted} break-all`}>{link}</span>
      <button type="button" onClick={copy} className="text-sm font-medium text-brand-500">{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}

export default function ViewEvent({ event, types, checkedIn, expected, attendees, staff }) {
  const [tab, setTab] = useState("Overview");
  const form = useForm({ name: "", phone: "" });
  const sold = types.reduce((n, t) => n + t.sold, 0);
  const revenue = types.reduce((n, t) => n + t.revenue, 0);

  const addStaff = (e) => {
    e.preventDefault();
    form.post(`/tickets/${event.id}/staff`, { preserveScroll: true, onSuccess: () => form.reset() });
  };

  return (
    <>
      <PageMeta title={event.title} description="Manage your event" />
      <PageBreadcrumb pageTitle={event.title} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {["Overview", "Attendees", "Gate staff"].map((name) => (
            <button key={name} type="button" onClick={() => setTab(name)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === name ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-300"}`}>
              {name}
            </button>
          ))}
        </div>
        <Link href={`/tickets/${event.id}/edit`} className="text-sm font-medium text-brand-500">Edit event</Link>
      </div>

      {tab === "Overview" && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            {[["Tickets sold", sold], ["Ticket value", `KES ${revenue.toLocaleString()}`], ["Checked in", `${checkedIn} / ${expected}`]].map(([label, value]) => (
              <div key={label} className={card}>
                <p className={muted}>{label}</p>
                <p className={`mt-2 text-2xl ${strong}`}>{value}</p>
              </div>
            ))}
          </div>
          <div className={`${card} space-y-3`}>
            {types.map((t) => (
              <div key={t.name} className="flex justify-between gap-4">
                <span className={strong}>{t.name}</span>
                <span className={muted}>{t.sold} of {t.quantity} sold</span>
              </div>
            ))}
          </div>
          <div className={card}>
            <p className={`mb-1 ${strong}`}>Share your event</p>
            {event.status === "published" ? <CopyLink link={event.link} /> : <p className={muted}>The link works once the event is published.</p>}
          </div>
        </div>
      )}

      {tab === "Attendees" && (
        <div className={card}>
          <div className="mb-4 flex justify-between">
            <h3 className={strong}>Attendees</h3>
            <a href={`/tickets/${event.id}/attendees.csv`} className="text-sm font-medium text-brand-500">Download CSV</a>
          </div>
          {attendees.data.length === 0 ? (
            <p className={muted}>Nobody has a ticket yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm text-gray-600 dark:text-gray-300">
                <thead>
                  <tr className={muted}>{["Name", "Phone", "Ticket", "Checked in"].map((h) => <th key={h} className="py-2 font-medium">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {attendees.data.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3">{a.name}</td>
                      <td>{a.phone}</td>
                      <td>{a.type}</td>
                      <td>{a.admitted} / {a.admits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-4 flex gap-5 text-sm font-medium text-brand-500">
            {attendees.prev_page_url && <Link href={attendees.prev_page_url} preserveState preserveScroll>Previous</Link>}
            {attendees.next_page_url && <Link href={attendees.next_page_url} preserveState preserveScroll>Next</Link>}
          </div>
        </div>
      )}

      {tab === "Gate staff" && (
        <div className="space-y-5">
          <form onSubmit={addStaff} className={`${card} grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]`}>
            {[["name", "Name"], ["phone", "Phone number"]].map(([name, label]) => (
              <div key={name}>
                <Input placeholder={label} aria-label={label} value={form.data[name]} onChange={(e) => form.setData(name, e.target.value)} />
                {form.errors[name] && <p className="mt-1 text-sm text-red-500">{form.errors[name]}</p>}
              </div>
            ))}
            <Button type="submit" disabled={form.processing}>Add staff</Button>
          </form>
          {staff.map((s) => (
            <div key={s.id} className={`${card} space-y-2`}>
              <div className="flex justify-between gap-4">
                <p className={strong}>{s.name} <span className={muted}>{s.phone}</span></p>
                <button type="button" className="text-sm text-red-500"
                  onClick={() => router.delete(`/tickets/${event.id}/staff/${s.id}`, { preserveScroll: true })}>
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
