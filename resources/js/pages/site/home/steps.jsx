import CtaButton from "@/components/site/cta-button";

const STEPS = [
    {
        title: "Create it in minutes",
        text: "Pick tickets, a fundraiser or a voting contest. Add the details, set your prices or goal, and publish.",
    },
    {
        title: "Share your link",
        text: "Send it on WhatsApp, Facebook or SMS. Supporters pay by M-Pesa with no account to create.",
    },
    {
        title: "Get paid securely",
        text: "Every sale lands in one wallet. Withdraw to your verified M-Pesa number when your earnings are released.",
    },
];

export default function Steps() {
    return (
        <section className="bg-gray-50 py-16 lg:py-20 dark:bg-gray-950">
            <div className="mx-auto max-w-(--breakpoint-xl) px-4 sm:px-6">
                <h2 className="max-w-2xl text-heading-six font-semibold text-gray-900 sm:text-heading-five dark:text-white">
                    Using ELPO PAY is easy, powerful and trusted
                </h2>

                <ol className="mt-10 grid gap-6 md:grid-cols-3">
                    {STEPS.map((step, i) => (
                        <li
                            key={step.title}
                            className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3"
                        >
                            <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-lg font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                                {i + 1}
                            </span>
                            <h3 className="mt-5 text-title-sm font-semibold text-gray-900 dark:text-white">
                                {step.title}
                            </h3>
                            <p className="mt-2 text-gray-500 dark:text-gray-400">
                                {step.text}
                            </p>
                        </li>
                    ))}
                </ol>

                <div className="mt-10">
                    <CtaButton size="lg" loggedInLabel="Go to dashboard" />
                </div>
            </div>
        </section>
    );
}
