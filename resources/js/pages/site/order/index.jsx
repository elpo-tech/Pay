import SiteLayout from "@/components/site/layout";
import { Head, Link, router } from "@inertiajs/react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect } from "react";

export default function Order({ order }) {
    // While waiting for payment, check again every few seconds.
    useEffect(() => {
        if (order.status !== "pending") return;
        const timer = setInterval(
            () => router.reload({ only: ["order"] }),
            4000,
        );
        return () => clearInterval(timer);
    }, [order.status]);

    if (order.status !== "paid") {
        const pending = order.status === "pending";

        return (
            <div className="mx-auto max-w-md space-y-4 px-4 py-20 text-center">
                <Head title="Payment" />
                {pending && (
                    <div className="mx-auto size-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
                )}
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {pending ? "Check your phone" : "Payment not completed"}
                </h1>
                <p>
                    {pending
                        ? `Enter your M-Pesa PIN to pay KES ${order.total.toLocaleString()}. Keep this page open.`
                        : "We did not receive your payment, so no tickets were issued."}
                </p>
                {!pending && (
                    <Link
                        href={`/events/${order.slug}`}
                        className="font-medium text-brand-500"
                    >
                        Try again
                    </Link>
                )}
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-md space-y-6 px-4 py-10">
            <Head title="Your tickets">
                <meta name="robots" content="noindex" />
            </Head>
            <p className="text-center text-sm">
                Keep this link private. Each QR code works once.
            </p>

            {order.tickets.map((ticket, i) => (
                <article
                    key={ticket.code}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white text-center dark:border-gray-800 dark:bg-white/3"
                >
                    <header className="bg-brand-500 px-5 py-4 text-white">
                        <h2 className="text-lg font-semibold">{order.event}</h2>
                        <p className="text-sm">{order.starts}</p>
                        <p className="text-sm">{order.venue}</p>
                    </header>
                    <div className="space-y-3 p-6">
                        {ticket.day && (
                            <p className="text-lg font-bold text-brand-500">
                                {ticket.day}
                            </p>
                        )}
                        <p className="font-semibold text-gray-900 dark:text-white">
                            {ticket.type} - Admits {ticket.admits}
                        </p>
                        <div className="mx-auto w-fit rounded-xl bg-white p-3">
                            <QRCodeSVG value={ticket.token} size={200} />
                        </div>
                        <p className="font-mono text-lg tracking-widest">
                            {ticket.code}
                        </p>
                        <p className="text-sm text-gray-500">
                            {order.name} - Ticket {i + 1} of{" "}
                            {order.tickets.length}
                        </p>
                    </div>
                </article>
            ))}
        </div>
    );
}

Order.layout = (page) => <SiteLayout>{page}</SiteLayout>;
