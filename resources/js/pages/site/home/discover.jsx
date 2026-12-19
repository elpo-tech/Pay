import { ArrowRightIcon, CheckIcon } from "@/components/site/icons";
import Photo from "@/components/site/photo";
import SmartLink from "@/components/site/smart-link";
import { CATEGORIES, LINKS } from "@/config/site";

const PRODUCTS = [
  {
    name: "Tickets",
    image: "ticket.jpg",
    text: "Sell tickets for concerts, shows, school and church events.",
    points: ["Regular, VIP, VVIP and free tickets", "QR codes that work once", "Scan at the gate with any phone"],
    cta: "Sell tickets",
    href: LINKS.register,
  },
  {
    name: "Fund",
    image: "don.png",
    text: "Raise money for a cause, with a fixed or open amount.",
    points: ["Medical, school fees, funerals, community", "Keep what you raise, no all-or-nothing", "Donors get an SMS receipt"],
    cta: "Start a fundraiser",
    href: LINKS.register,
  },
  {
    name: "Vote",
    image: "vote.jpg",
    text: "Run free or paid voting for pageants, awards and talent shows.",
    points: ["Votes counted only after payment", "Organizers cannot edit results", "Live leaderboard, your choice"],
    cta: "Run a vote",
    href: LINKS.register,
  },
];

export default function Discover() {
  return (
    <section className="bg-white py-16 lg:py-20 dark:bg-gray-900">
      <div className="mx-auto max-w-(--breakpoint-xl) px-4 sm:px-6">
        <h2 className="max-w-2xl text-heading-six font-semibold text-gray-900 sm:text-heading-five dark:text-white">
          Discover what you can do, inspired by what you care about
        </h2>
        <p className="mt-3 text-lg text-gray-500 dark:text-gray-400">
          We&rsquo;ve got you covered.
        </p>

        {/* Category pills */}
        <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {CATEGORIES.map((c) => (
            <SmartLink
              key={c}
              href={LINKS.fundraisers}
              className="shrink-0 rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-brand-500 hover:text-brand-600 dark:border-gray-700 dark:text-gray-300 dark:hover:border-brand-400 dark:hover:text-brand-400"
            >
              {c}
            </SmartLink>
          ))}
        </div>

        {/* Product cards */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <article
              key={p.name}
              className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:shadow-theme-lg dark:border-gray-800 dark:bg-white/3"
            >
              <div className="aspect-16/10 overflow-hidden">
                <Photo
                  src={p.image}
                  alt=""
                  className="transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-title-lg font-semibold text-gray-900 dark:text-white">
                  {p.name}
                </h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400">{p.text}</p>
                <ul className="mt-4 space-y-2">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-brand-500" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <SmartLink
                  href={p.href}
                  className="mt-6 inline-flex items-center gap-2 pt-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
                >
                  {p.cta}
                  <ArrowRightIcon className="size-4 rtl:rotate-180" />
                </SmartLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
