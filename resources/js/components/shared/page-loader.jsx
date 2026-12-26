import { router } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";

const SHOW_AFTER_MS = 300; // quick page changes never show the loader
const MIN_VISIBLE_MS = 400; // once shown, it stays long enough not to flicker

// Full-screen loader with the ELPO Pay logo. It replaces Inertia's thin
// blue progress line and appears whenever a page takes a moment to open.
export default function PageLoader() {
    const [visible, setVisible] = useState(false);
    const timers = useRef({ show: null, hide: null, shownAt: 0 });

    useEffect(() => {
        const t = timers.current;

        const offStart = router.on("start", (event) => {
            // Visits that ask for no progress (showProgress: false) stay quiet.
            if (!event.detail.visit.showProgress) return;

            clearTimeout(t.hide);
            clearTimeout(t.show);

            // Already on screen (a second page change right after the first): keep it.
            if (t.shownAt) return;

            t.show = setTimeout(() => {
                t.shownAt = Date.now();
                setVisible(true);
            }, SHOW_AFTER_MS);
        });

        const offFinish = router.on("finish", () => {
            clearTimeout(t.show);

            if (!t.shownAt) return; // it never appeared, nothing to hide

            const wait = Math.max(0, MIN_VISIBLE_MS - (Date.now() - t.shownAt));
            clearTimeout(t.hide);
            t.hide = setTimeout(() => {
                t.shownAt = 0;
                setVisible(false);
            }, wait);
        });

        return () => {
            offStart();
            offFinish();
            clearTimeout(t.show);
            clearTimeout(t.hide);
        };
    }, []);

    return (
        <div
            role="status"
            aria-live="polite"
            aria-hidden={!visible}
            className={
                "fixed inset-0 z-999999 flex flex-col items-center justify-center bg-white/85 backdrop-blur-sm transition-opacity duration-200 dark:bg-gray-900/85 " +
                (visible ? "opacity-100" : "pointer-events-none opacity-0")
            }
        >
            <div className="relative flex size-28 items-center justify-center">
                {/* spinning ring */}
                <span className="absolute inset-0 animate-spin rounded-full border-4 border-brand-500/15 border-t-brand-500 motion-reduce:animate-none dark:border-white/15 dark:border-t-white" />
                {/* logo, gently pulsing: normal in light mode, white in dark mode */}
                <img
                    src="/images/logo/logo-icon.svg"
                    alt=""
                    className="size-14 animate-pulse object-contain motion-reduce:animate-none dark:hidden"
                />
                <img
                    src="/images/logo/logo-white.svg"
                    alt=""
                    className="hidden size-14 animate-pulse object-contain motion-reduce:animate-none dark:block"
                />
            </div>
            <p className="mt-5 text-sm font-medium text-gray-500 dark:text-gray-400">
                Loading...
            </p>
            <span className="sr-only">Loading the next page</span>
        </div>
    );
}
