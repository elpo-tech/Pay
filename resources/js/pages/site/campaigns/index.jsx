import CampaignCard from "@/components/site/campaign-card";
import SiteLayout from "@/components/site/layout";
import { Head, Link } from "@inertiajs/react";

export default function Campaigns({ campaigns }) {
  return (
    <div className="mx-auto max-w-(--breakpoint-xl) px-4 py-12 sm:px-6">
      <Head title="Fundraisers" />
      <h1 className="mb-8 text-heading-six font-semibold text-gray-900 dark:text-white">Support a cause</h1>
      {campaigns.data.length === 0 && <p className="py-16 text-center text-gray-500">No campaigns are open right now.</p>}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {campaigns.data.map((c) => <CampaignCard key={c.slug} campaign={c} />)}
      </div>
      <div className="mt-8 flex justify-center gap-6 text-sm font-medium text-brand-500">
        {campaigns.prev_page_url && <Link href={campaigns.prev_page_url}>Previous</Link>}
        {campaigns.next_page_url && <Link href={campaigns.next_page_url}>Next</Link>}
      </div>
    </div>
  );
}

Campaigns.layout = (page) => <SiteLayout>{page}</SiteLayout>;
