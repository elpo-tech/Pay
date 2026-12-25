import { useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import AppLayout from "@/components/layout/app-layout";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const box = "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const strong = "font-medium text-gray-800 dark:text-white/90";
const primary = "inline-flex items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600";

const statusColors = {
  published: "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-400",
  pending_review: "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
  paused: "bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400",
  cancelled: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
  draft: "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300",
};

const actions = {
  delete: { title: "Delete event", button: "Delete", text: "It will be removed from your list." },
  pause: { title: "Pause event", button: "Pause", text: "It stops being available until you resume it." },
  resume: { title: "Resume event", button: "Resume", text: "It will be published again." },
  reject: { title: "Send back to organizer", button: "Send back", text: "It will be unpublished until changes are approved." },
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
          <p className={muted}><span className={strong}>{event.title}</span>: {info.text}</p>
          {action === "reject" && (
            <label className="block">
              <span className={`mb-1.5 block ${muted}`}>Reason</span>
              <textarea rows={4} value={form.data.note} onChange={(e) => form.setData("note", e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90" />
              {form.errors.note && <span className="text-sm text-red-500">{form.errors.note}</span>}
            </label>
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={form.processing}>{info.button}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Tickets({ events, totals, isAdmin }) {
  const [pending, setPending] = useState(null); // { action, event }
  const ask = (action, event, label, color = "text-gray-500") => (
    <button type="button" className={`font-medium ${color}`} onClick={() => setPending({ action, event })}>{label}</button>
  );
  const columns = ["Event", ...(isAdmin ? ["Organizer"] : []), "Date", "Status", "Sold", "Revenue", ""];

  return (
    <>
      <PageMeta title="Tickets" description="Your events" />
      <PageBreadcrumb pageTitle="Tickets" />

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className={muted}>
          {totals.events} {totals.events === 1 ? "event" : "events"} · {totals.published} published
        </p>
        <Link href="/tickets/create" className={primary}>+ Create event</Link>
      </div>

      <div className={box}>
        {events.data.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <h3 className={strong}>No events yet</h3>
            <p className={`mt-1 mb-5 ${muted}`}>Create your first event and start selling tickets.</p>
            <Link href="/tickets/create" className={primary}>Create your first event</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  {columns.map((column) => (
                    <th key={column} className={`px-5 py-3 font-medium ${muted}`}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-600 dark:divide-gray-800 dark:text-gray-300">
                {events.data.map((event) => (
                  <tr key={event.id}>
                    <td className="px-5 py-4">
                      <p className={strong}>{event.title}</p>
                      <p className={muted}>
                        {event.venue ?? "No venue yet"}
                        {event.visibility === "link" && " · Link only"}
                      </p>
                    </td>
                    {isAdmin && <td className="px-5 py-4">{event.organizer}</td>}
                    <td className="px-5 py-4 whitespace-nowrap">{event.date ?? "—"}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap capitalize ${statusColors[event.status] ?? statusColors.draft}`}>
                        {event.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">{event.sold} / {event.quantity}</td>
                    <td className="px-5 py-4 whitespace-nowrap">KES {event.revenue.toLocaleString()}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-3 whitespace-nowrap">
                        <Link href={`/tickets/${event.id}`} className="font-medium text-brand-500">View</Link>
                        {isAdmin && event.status === "published" && ask("pause", event, "Pause")}
                        {isAdmin && event.status === "paused" && ask("resume", event, "Resume")}
                        {isAdmin && ["pending_review", "published", "paused"].includes(event.status) && ask("reject", event, "Reject", "text-orange-500")}
                        {event.canDelete && ask("delete", event, "Delete", "text-red-500")}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pending && <ConfirmDialog {...pending} onClose={() => setPending(null)} />}

      {events.last_page > 1 && (
        <div className="mt-4 flex items-center justify-between">
          {events.prev_page_url ? <Link href={events.prev_page_url} className="text-sm text-brand-500">Previous</Link> : <span />}
          <span className={muted}>Page {events.current_page} of {events.last_page}</span>
          {events.next_page_url ? <Link href={events.next_page_url} className="text-sm text-brand-500">Next</Link> : <span />}
        </div>
      )}
    </>
  );
}

Tickets.layout = (page) => <AppLayout>{page}</AppLayout>;