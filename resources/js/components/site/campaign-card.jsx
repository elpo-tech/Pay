import { Link } from "@inertiajs/react";

export default function CampaignCard({ campaign }) {
  const percent = campaign.goal ? Math.min(100, (campaign.raised / campaign.goal) * 100) : 0;

  return (
    <Link href={`/campaigns/${campaign.slug}`} className="overflow-hidden rounded-2xl border border-gray-200 transition hover:shadow-theme-lg dark:border-gray-800">
      <div className="aspect-video bg-gray-100 dark:bg-white/5">
        {campaign.cover && <img src={campaign.cover} alt="" className="size-full object-cover" />}
      </div>
      <div className="space-y-2 p-4">
        <p className="text-sm font-medium text-brand-500">{campaign.category}</p>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{campaign.title}</h3>
        {campaign.goal && (
          <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${percent}%` }} />
          </div>
        )}
        <p className="text-sm text-gray-500">
          <strong className="text-gray-900 dark:text-white">KES {campaign.raised.toLocaleString()}</strong> raised
          {campaign.goal && ` of KES ${campaign.goal.toLocaleString()}`}
        </p>
      </div>
    </Link>
  );
}
