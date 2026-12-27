import ButtonLink from "@/components/site/button-link";
import { LINKS } from "@/config/site";
import { cn } from "@/utils";
import { Head } from "@inertiajs/react";
import { useId, useState } from "react";

const FAQS = [
    {
        q: "How much does ELPO PAY charge?",
        a: "We take 5% of the price on every paid ticket, donation and vote. Free tickets and free votes carry no fee. You choose whether the 5% comes out of your earnings or is added to what supporters pay, and every charge is shown before anyone pays.",
    },
    {
        q: "Do my supporters need an account?",
        a: "No. Buyers, donors and voters only need a phone number. They pay with an M-Pesa prompt and get an SMS confirmation. Ticket buyers can open all their tickets later by entering their number and a one-time code.",
    },
    {
        q: "How and when do I get paid?",
        a: "Every sale goes into your ELPO PAY wallet. Ticket earnings are released 24 hours after the event ends, fundraiser earnings straight away (your first campaign has a 48-hour hold), and vote earnings 24 hours after the contest closes. Then you withdraw to your own verified M-Pesa number, from KES 500.",
    },
    {
        q: "Can someone copy or share my QR ticket?",
        a: "Each QR code is signed and works once. The first scan at the gate wins, so a screenshot or a forwarded copy is refused after that. Gate staff get a scan-only login for your event, and can look up a ticket by phone number if a battery dies.",
    },
    {
        q: "Can votes be rigged?",
        a: "We make it very hard. A vote counts only after payment is confirmed, votes cannot be edited by organizers, and free votes are protected with one-time codes and rate limits. If we find fraud, an admin can void votes with a logged reason.",
    },
    {
        q: "What happens if an event is cancelled?",
        a: "Buyers are refunded in full, including fees, to the number they paid from, normally within 7 days. If an event is postponed, tickets stay valid for the new date and buyers can ask for a refund within 14 days. Donations are not refundable, except for fraud or a mistake reported within 24 hours.",
    },
    {
        q: "What do I need to start?",
        a: "You must be 18 or older. Sign up with your phone number and you can create drafts right away. To publish and receive payouts, verify your full name and national ID, and make sure the name on your M-Pesa account matches. Your first event or campaign is reviewed before it goes live.",
    },
];

function Item({ index, item, open, onToggle }) {
    const uid = useId();
    const buttonId = `${uid}-button`;
    const panelId = `${uid}-panel`;

    return (
        <div
            className={cn(
                "rounded-2xl border transition-colors",
                open
                    ? "border-brand-300 bg-brand-50/60 dark:border-brand-500/40 dark:bg-brand-500/10"
                    : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-800 dark:bg-white/3 dark:hover:border-gray-700",
            )}
        >
            <h3>
                <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={onToggle}
                    className="flex w-full items-center gap-4 rounded-2xl p-4 text-start outline-none focus-visible:ring-3 focus-visible:ring-brand-500/30 sm:p-5"
                >
                    <span
                        className={cn(
                            "hidden size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors sm:flex",
                            open
                                ? "bg-brand-500 text-white"
                                : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
                        )}
                    >
                        {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-base font-semibold text-gray-900 sm:text-lg dark:text-white">
                        {item.q}
                    </span>
                    <span
                        aria-hidden="true"
                        className={cn(
                            "relative size-8 shrink-0 rounded-full border transition-colors",
                            open
                                ? "border-brand-500 bg-brand-500 text-white"
                                : "border-gray-300 text-gray-600 dark:border-gray-700 dark:text-gray-300",
                        )}
                    >
                        <span className="absolute top-1/2 left-1/2 h-0.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded bg-current" />
                        <span
                            className={cn(
                                "absolute top-1/2 left-1/2 h-3.5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded bg-current transition-transform duration-300",
                                open && "scale-y-0",
                            )}
                        />
                    </span>
                </button>
            </h3>

            <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                inert={!open}
                className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                )}
            >
                <div className="overflow-hidden">
                    <p className="px-4 pb-5 text-gray-600 sm:ps-18 sm:pe-5 dark:text-gray-300">
                        {item.a}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function Faq() {
    const [openIndex, setOpenIndex] = useState(0);

    const schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
    };

    return (
        <section
            id="faq"
            className="scroll-mt-24 bg-gray-50 py-16 lg:py-24 dark:bg-gray-950"
        >
            <Head>
                <script type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            </Head>

            <div className="mx-auto grid max-w-(--breakpoint-xl) gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
                <div className="lg:sticky lg:top-28 lg:self-start">
                    <p className="text-sm font-semibold tracking-wide text-brand-500 uppercase dark:text-brand-400">
                        FAQ
                    </p>
                    <h2 className="mt-3 text-heading-six font-semibold text-gray-900 sm:text-heading-five dark:text-white">
                        Questions? Answers.
                    </h2>
                    <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
                        The seven things people ask us most, in plain words.
                    </p>

                    <div className="mt-8 rounded-2xl bg-brand-950 p-6">
                        <h3 className="text-title-sm font-semibold text-white">
                            Still need help?
                        </h3>
                        <p className="mt-2 text-sm text-gray-300">
                            Send us a message and we will reply within working
                            days.
                        </p>
                        <ButtonLink
                            href={LINKS.contact}
                            variant="white"
                            className="mt-5"
                        >
                            Contact us
                        </ButtonLink>
                    </div>
                </div>

                <div className="space-y-3">
                    {FAQS.map((item, i) => (
                        <Item
                            key={item.q}
                            index={i}
                            item={item}
                            open={openIndex === i}
                            onToggle={() =>
                                setOpenIndex(openIndex === i ? -1 : i)
                            }
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
