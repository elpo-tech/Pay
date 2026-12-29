import { Link } from "@inertiajs/react";
import { PageMeta } from "@/components/shared/page-meta";
import { docs } from "./content";

const pages = [
    ["terms", "Terms"],
    ["privacy", "Privacy"],
    ["cookies", "Cookies"],
];

// Shows **text** in bold.
const rich = (text) =>
    text
        .split("**")
        .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

export default function Legal({ type }) {
    const doc = docs[type];

    return (
        <div className="min-h-screen bg-white px-5 py-10 dark:bg-gray-900">
            <PageMeta title={doc.title} description={`ELPO PAY ${doc.title}`} />
            <article className="mx-auto max-w-3xl text-gray-700 dark:text-gray-300">
                <nav className="flex flex-wrap items-center gap-4 text-sm">
                    <Link href="/" className="text-brand-500">
                        ← Home
                    </Link>
                    {pages.map(([key, name]) => (
                        <Link
                            key={key}
                            href={`/${key}`}
                            className={
                                key === type
                                    ? "font-semibold text-gray-900 dark:text-white"
                                    : "text-gray-500"
                            }
                        >
                            {name}
                        </Link>
                    ))}
                </nav>
                <h1 className="mt-6 text-3xl font-semibold text-gray-900 dark:text-white">
                    ELPO PAY {doc.title}
                </h1>
                <p className="mt-2 text-sm">
                    A product of ELPO TECHNOLOGIES LTD. Effective date:
                    21/12/2026
                </p>
                {doc.sections.map((section) => (
                    <section key={section.title} className="mt-8">
                        <h2 className="mb-3 text-xl font-semibold text-gray-900 dark:text-white">
                            {section.title}
                        </h2>
                        <ul className="list-disc space-y-2 ps-5">
                            {section.points.map((point) => (
                                <li key={point}>{rich(point)}</li>
                            ))}
                        </ul>
                    </section>
                ))}
            </article>
        </div>
    );
}
