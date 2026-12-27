import AppLayout from "@/components/layout/app-layout";
import { PageMeta } from "@/components/shared/page-meta";

export default function AdminHome({ stats }) {
    const cards = [
        ["Organizers", stats.organizers],
        ["New in the last 7 days", stats.newThisWeek],
    ];

    return (
        <>
            <PageMeta title="Admin" description="ELPO PAY admin" />
            <h1 className="mb-5 text-xl font-semibold text-gray-800 dark:text-white/90">
                Admin
            </h1>
            <div className="grid gap-4 sm:grid-cols-2">
                {cards.map(([label, value]) => (
                    <div
                        key={label}
                        className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
                    >
                        <p className="text-sm text-gray-500">{label}</p>
                        <p className="mt-2 text-3xl font-semibold text-gray-800 dark:text-white/90">
                            {value}
                        </p>
                    </div>
                ))}
            </div>
        </>
    );
}

AdminHome.layout = (page) => <AppLayout>{page}</AppLayout>;
