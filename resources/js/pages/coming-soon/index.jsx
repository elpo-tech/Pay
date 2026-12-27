import AppLayout from "@/components/layout/app-layout";
import { PageMeta } from "@/components/shared/page-meta";

export default function ComingSoon() {
    return (
        <>
            <PageMeta title="Coming Soon" description="ELPO PAY Coming Soon" />

            <div className="py-24 text-center">
                <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
                    Coming soon
                </h1>
                <p className="mt-2 text-gray-500">
                    We are still building this page.
                </p>
            </div>
        </>
    );
}

ComingSoon.layout = (page) => <AppLayout>{page}</AppLayout>;
