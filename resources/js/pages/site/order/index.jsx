import SiteLayout from "@/components/site/layout";
import { Head } from "@inertiajs/react";
import { QRCodeSVG } from "qrcode.react";

export default function Order({ order }) {
  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-10">
      <Head title="Your tickets">
        <meta name="robots" content="noindex" />
      </Head>
      <p className="text-center text-sm">Keep this link private. Each QR code works once.</p>

      {order.tickets.map((ticket, i) => (
        <article key={ticket.code} className="overflow-hidden rounded-2xl border border-gray-200 bg-white text-center dark:border-gray-800 dark:bg-white/3">
          <header className="bg-brand-500 px-5 py-4 text-white">
            <h2 className="text-lg font-semibold">{order.event}</h2>
            <p className="text-sm">{order.starts}</p>
            <p className="text-sm">{order.venue}</p>
          </header>
          <div className="space-y-3 p-6">
            <p className="font-semibold text-gray-900 dark:text-white">
              {ticket.type} · Admits {ticket.admits}
            </p>
            <div className="mx-auto w-fit rounded-xl bg-white p-3">
              <QRCodeSVG value={ticket.token} size={200} />
            </div>
            <p className="font-mono text-lg tracking-widest">{ticket.code}</p>
            <p className="text-sm text-gray-500">{order.name} · Ticket {i + 1} of {order.tickets.length}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

Order.layout = (page) => <SiteLayout>{page}</SiteLayout>;
