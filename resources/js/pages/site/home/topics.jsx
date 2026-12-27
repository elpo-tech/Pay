import Photo from "@/components/site/photo";
import SmartLink from "@/components/site/smart-link";
import { LINKS } from "@/config/site";

const TOPICS = [
    {
        title: "Concerts & shows",
        text: "Sell VIP and regular tickets",
        image: "concert.jpg",
        href: LINKS.events,
    },
    {
        title: "Schools & awards",
        text: "Fees, galas and award nights",
        image: "shule.jpg",
        href: LINKS.contests,
    },
    {
        title: "Pageants",
        text: "Paid voting you can trust",
        image: "topic-pageants.svg",
        href: LINKS.contests,
    },
    {
        title: "Church & faith",
        text: "Harambees and building funds",
        image: "topic-faith.svg",
        href: LINKS.fundraisers,
    },
    {
        title: "Chamas & community",
        text: "Collect shares and contributions",
        image: "topic-community.svg",
        href: LINKS.fundraisers,
    },
    {
        title: "Medical & emergencies",
        text: "Rally support when it matters",
        image: "topic-medical.svg",
        href: LINKS.fundraisers,
    },
];

export default function Topics() {
    return (
        <section className="bg-gray-50 py-16 lg:py-20 dark:bg-gray-950">
            <div className="mx-auto grid max-w-(--breakpoint-xl) gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
                <div className="lg:sticky lg:top-28 lg:self-start">
                    <h2 className="text-heading-six font-semibold text-gray-900 sm:text-heading-five dark:text-white">
                        Get what you need to help your event or cause succeed
                    </h2>
                    <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
                        From concerts and school galas to funerals, medical
                        emergencies and community projects. Whatever you are
                        organizing, start here.
                    </p>
                    <p className="mt-6 text-gray-500 dark:text-gray-400">
                        Still have questions?{" "}
                        <SmartLink
                            href="/#how-it-works"
                            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                        >
                            Learn how ELPO PAY works
                        </SmartLink>
                    </p>
                </div>

                <div>
                    <p className="text-sm font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
                        Featured topics
                    </p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {TOPICS.map((t) => (
                            <SmartLink
                                key={t.title}
                                href={t.href}
                                className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-3 transition hover:shadow-theme-md dark:border-gray-800 dark:bg-white/3"
                            >
                                <div className="size-20 shrink-0 overflow-hidden rounded-xl">
                                    <Photo src={t.image} alt="" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                                        {t.title}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {t.text}
                                    </p>
                                </div>
                            </SmartLink>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
