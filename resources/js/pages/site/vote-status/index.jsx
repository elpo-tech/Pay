import SiteLayout from "@/components/site/layout";
import { Head, Link, router } from "@inertiajs/react";
import { useEffect } from "react";

export default function VoteStatus({ order }) {
  useEffect(() => {
    if (order.status !== "pending") return;
    const timer = setInterval(() => router.reload({ only: ["order"] }), 4000);
    return () => clearInterval(timer);
  }, [order.status]);

  const [title, text] = {
    pending: ["Check your phone", `Enter your M-Pesa PIN to pay KES ${order.total.toLocaleString()}. Keep this page open.`],
    paid: ["Votes counted", `${order.quantity} vote(s) for ${order.nominee}. Thank you.`],
    late: ["Voting had closed", "Your payment arrived too late to count. We have been told and will refund you."],
  }[order.status] ?? ["Payment not completed", "We did not receive your payment, so no votes were counted."];

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-20 text-center">
      <Head title={title} />
      {order.status === "pending" && <div className="mx-auto size-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />}
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">{title}</h1>
      <p>{text}</p>
      {order.status !== "pending" && <Link href={`/contests/${order.slug}`} className="font-medium text-brand-500">Back to the contest</Link>}
    </div>
  );
}

VoteStatus.layout = (page) => <SiteLayout>{page}</SiteLayout>;
