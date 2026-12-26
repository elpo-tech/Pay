import CampaignCard from "@/components/site/campaign-card";
import { Link } from "@inertiajs/react";

export default function OpenCampaigns({ campaigns = [] }) {
  if (!campaigns.length) return null;

  return (
    <section className="py-16 lg:py-20">
      <div className="mx-auto max-w-(--breakpoint-xl) px-4 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-heading-six font-semibold text-gray-900 dark:text-white">Support a cause</h2>
          <Link href="/campaigns" className="text-sm font-semibold text-brand-500">View all →</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => <CampaignCard key={c.slug} campaign={c} />)}
        </div>
      </div>
    </section>
  );
}
