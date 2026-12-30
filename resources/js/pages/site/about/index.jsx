import SiteLayout from "@/components/site/layout";
import { Head, Link } from "@inertiajs/react";
import { FaHandHoldingHeart, FaTicket, FaTrophy } from "react-icons/fa6";

// Fill these in when ready. Empty ones are not shown.
const contact = { email: "", phone: "", address: "" };

const products = [
    [
        FaTicket,
        "Tickets",
        "Sell event tickets, issue QR codes and check people in at the gate.",
        "/events",
        "Browse events",
    ],
    [
        FaHandHoldingHeart,
        "Fund",
        "Raise money for medical bills, school fees, funerals and community projects.",
        "/campaigns",
        "See fundraisers",
    ],
    [
        FaTrophy,
        "Vote",
        "Run free or paid voting for pageants, awards and school contests.",
        "/contests",
        "See contests",
    ],
];

const values = [
    [
        "Simple",
        "One account and one wallet. Supporters need no account, only a phone number.",
    ],
    [
        "Trusted",
        "Each QR ticket works once, votes count only after confirmation, and organizers cannot edit vote totals.",
    ],
    ["Fast", "Pay in moments with an M-Pesa prompt on your phone."],
];

const card =
    "rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3";
const title =
    "text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-white";

export default function About() {
    const details = Object.values(contact).filter(Boolean);

    return (
        <div className="mx-auto max-w-(--breakpoint-xl) space-y-20 px-4 py-14 sm:px-6">
            <Head title="About us" />

            <header className="mx-auto max-w-3xl space-y-5 text-center">
                <p className="text-sm font-semibold tracking-widest text-brand-500 uppercase">
                    About ELPO PAY
                </p>
                <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl dark:text-white">
                    Raise it. Sell it. Vote on it.
                </h1>
                <p className="text-lg">
                    ELPO PAY is a Kenyan platform where anyone can sell event
                    tickets, raise money and run voting contests, and get paid
                    through M-Pesa.
                </p>
            </header>

            <section className="grid gap-6 lg:grid-cols-2">
                <div className={card}>
                    <h2 className={`mb-3 ${title}`}>The problem</h2>
                    <p>
                        Organizers juggle separate tools for tickets and
                        fundraising, and count votes by hand. Payments are
                        checked from screenshots, paper tickets can be copied
                        and votes are easy to rig.
                    </p>
                </div>
                <div className={card}>
                    <h2 className={`mb-3 ${title}`}>Our answer</h2>
                    <p>
                        One platform brings tickets, fundraising and voting
                        together. Payments are confirmed automatically, and
                        every organizer follows their money from one dashboard.
                    </p>
                </div>
            </section>

            <section>
                <h2 className={`mb-8 text-center ${title}`}>What you can do</h2>
                <div className="grid gap-6 md:grid-cols-3">
                    {products.map(([Icon, name, text, href, label]) => (
                        <div
                            key={name}
                            className={`${card} flex flex-col gap-3 transition hover:-translate-y-1 hover:shadow-theme-lg`}
                        >
                            <span className="flex size-14 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                                <Icon aria-hidden="true" className="size-7" />
                            </span>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                {name}
                            </h3>
                            <p className="flex-1">{text}</p>
                            <Link
                                href={href}
                                className="text-sm font-semibold text-brand-500"
                            >
                                {label} →
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <h2 className={`mb-8 text-center ${title}`}>
                    What we stand for
                </h2>
                <div className="grid gap-6 md:grid-cols-3">
                    {values.map(([name, text]) => (
                        <div
                            key={name}
                            className="border-s-4 border-brand-500 ps-5"
                        >
                            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                                {name}
                            </h3>
                            <p>{text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="rounded-3xl bg-brand-500 px-6 py-12 text-center text-white">
                <h2 className="text-2xl font-semibold sm:text-3xl">
                    Fair and clear pricing
                </h2>
                <p className="mx-auto mt-3 max-w-2xl">
                    We charge 5% on paid tickets, donations and votes. Free
                    tickets and free votes carry no fee.
                </p>
                <Link
                    href="/signup"
                    className="mt-6 inline-block rounded-full bg-white px-6 py-3 font-semibold text-brand-500"
                >
                    Start organizing
                </Link>
            </section>

            <section className="text-center">
                <p>
                    ELPO PAY is a product of{" "}
                    <strong className="text-gray-900 dark:text-white">
                        <a
                            href="https://elpotechcompany.com"
                            target="_blank"
                            rel="noreferrer"
                        >
                            ELPO TECHNOLOGIES LTD
                        </a>
                    </strong>
                    .
                </p>
                {details.length > 0 && (
                    <p className="mt-2">{details.join(" · ")}</p>
                )}
            </section>
        </div>
    );
}

About.layout = (page) => <SiteLayout>{page}</SiteLayout>;
