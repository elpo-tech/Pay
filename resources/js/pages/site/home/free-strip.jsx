const ITEMS = [
    {
        big: "Free",
        small: "to start",
        text: "Create your event, fundraiser or contest at no cost.",
    },
    {
        big: "5%",
        small: "on paid items",
        text: "Free tickets and free votes carry no fee at all.",
    },
    {
        big: "M-Pesa",
        small: "in seconds",
        text: "Supporters pay with a simple prompt on their phone.",
    },
];

export default function FreeStrip() {
    return (
        <section
            id="pricing"
            className="bg-white py-10 lg:py-10 dark:bg-gray-900"
        >
            <div className="mx-auto max-w-(--breakpoint-xl) px-4 text-center sm:px-6">
                <p className="text-sm font-semibold tracking-wide text-brand-500 uppercase dark:text-brand-400">
                    No fee to get started
                </p>
                <h2 className="mx-auto mt-3 max-w-3xl text-heading-six font-semibold text-gray-900 sm:text-heading-five dark:text-white">
                    One simple fee, only when you get paid
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-500 dark:text-gray-400">
                    Set up in minutes. Choose whether you absorb the 5% or pass
                    it on to supporters, and every charge is shown before anyone
                    pays.
                </p>

                <div className="mt-10 grid gap-4 text-start sm:grid-cols-3">
                    {ITEMS.map((item) => (
                        <div
                            key={item.big}
                            className="rounded-2xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-white/3"
                        >
                            <p className="text-heading-six font-semibold text-gray-900 dark:text-white">
                                {item.big}{" "}
                                <span className="text-base font-medium text-gray-500 dark:text-gray-400">
                                    {item.small}
                                </span>
                            </p>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                {item.text}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
