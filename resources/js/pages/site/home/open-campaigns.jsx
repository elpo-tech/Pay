import CampaignCard from "@/components/site/campaign-card";
import { Link } from "@inertiajs/react";

export default function OpenCampaigns({ campaigns = [] }) {
    if (!campaigns.length) return null;

    return (
        <section className="py-16 lg:py-20">
            <div className="mx-auto max-w-(--breakpoint-xl) px-4 sm:px-6">
                <div className="mb-8 flex items-end justify-between gap-4">
                    <h2 className="text-heading-six w-fit font-semibold text-white bg-brand-500 rounded-[20px] px-4 py-2">
                        Support a cause
                    </h2>
                    <div
                        aria-hidden="true"
                        className="h-0.5 -ml-4 flex-1 self-center rounded-full bg-brand-500"
                    />
                    <Link
                        href="/campaigns"
                        className="text-sm font-semibold text-brand-500"
                    >
                        View all ➔
                    </Link>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {campaigns.map((c) => (
                        <CampaignCard key={c.slug} campaign={c} />
                    ))}
                </div>
            </div>
        </section>
    );
}
