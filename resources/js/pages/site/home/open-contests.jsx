import { Link } from "@inertiajs/react";

export default function OpenContests({ contests = [] }) {
    if (!contests.length) return null;

    return (
        <section className="py-2 lg:py-2">
            <div className="mx-auto max-w-(--breakpoint-xl) px-4 sm:px-6">
                <div className="mb-8 flex items-end justify-between gap-4">
                    <h2 className="text-heading-six w-fit font-semibold text-white bg-brand-500 rounded-[20px] px-4 py-2">
                        Vote Now
                    </h2>
                    <div
                        aria-hidden="true"
                        className="h-0.5 -ml-4 flex-1 self-center rounded-full bg-brand-500"
                    />
                    <Link
                        href="/contests"
                        className="text-sm font-semibold text-brand-500"
                    >
                        View all ➔
                    </Link>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {contests.map((c) => (
                        <Link
                            key={c.slug}
                            href={`/contests/${c.slug}`}
                            className="overflow-hidden rounded-2xl border border-gray-200 transition hover:shadow-theme-lg dark:border-gray-800"
                        >
                            <div className="aspect-video bg-gray-100 dark:bg-white/5">
                                {c.banner && (
                                    <img
                                        src={c.banner}
                                        alt=""
                                        className="size-full object-cover"
                                    />
                                )}
                            </div>
                            <div className="p-4">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {c.title}
                                </h3>
                                <p className="text-sm text-gray-500">
                                    Closes {c.closes}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
