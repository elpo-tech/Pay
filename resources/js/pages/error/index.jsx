import GridShape from "@/components/shared/grid-shape";
import { Head } from "@inertiajs/react";

const errors = {
    403: ["Access denied", "You don’t have permission to open this page."],
    404: ["Page not found", "We can’t find the page you are looking for."],
    419: [
        "Page expired",
        "Your session timed out. Go back, refresh and try again.",
    ],
    429: ["Too many requests", "Please wait a moment, then try again."],
    500: [
        "Something went wrong",
        "The problem is on our side. Please try again shortly.",
    ],
    503: [
        "Back soon",
        "ELPO PAY is under maintenance. Please check again shortly.",
    ],
};
const illustrations = [404, 500, 503]; // pictures that came with the template

export default function ErrorPage({ status }) {
    const [title, text] = errors[status] ?? errors[500];

    return (
        <div className="relative z-1 flex min-h-screen flex-col items-center justify-center overflow-hidden p-6">
            <Head title={title} />
            <GridShape />
            <div className="mx-auto w-full max-w-118 text-center">
                <h1 className="mb-8 text-3xl font-bold text-gray-800 sm:text-5xl dark:text-white/90">
                    {title}
                </h1>

                {illustrations.includes(status) ? (
                    <>
                        <img
                            src={`/images/error/${status}.svg`}
                            alt={`${status}`}
                            className="mx-auto dark:hidden"
                        />
                        <img
                            src={`/images/error/${status}-dark.svg`}
                            alt={`${status}`}
                            className="mx-auto hidden dark:block"
                        />
                    </>
                ) : (
                    <p className="text-8xl font-extrabold text-brand-500 sm:text-9xl">
                        {status}
                    </p>
                )}

                <p className="mt-10 mb-6 text-base text-gray-700 sm:text-lg dark:text-gray-400">
                    {text}
                </p>

                <div className="flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    >
                        Go back
                    </button>
                    <a
                        href="/"
                        className="rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white"
                    >
                        Home page
                    </a>
                </div>
            </div>
            <p className="absolute bottom-6 text-sm text-gray-500">
                © {new Date().getFullYear()} ELPO PAY. All rights reserved.
            </p>
        </div>
    );
}
