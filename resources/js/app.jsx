import "./bootstrap";

import "../css/app.css";
import "flatpickr/dist/flatpickr.css";

import PageLoader from "@/components/shared/page-loader";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts";
import { I18nProvider } from "@/i18n";
import { createInertiaApp } from "@inertiajs/react";
import { createRoot } from "react-dom/client";

const appName = import.meta.env.VITE_APP_NAME || "ELPO PAY";
const pages = import.meta.glob("./pages/**/index.jsx");

createInertiaApp({
    // Turns off the thin blue line; <PageLoader /> below replaces it.
    progress: false,
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => {
        const loader = pages[`./pages/${name}/index.jsx`];
        if (!loader) throw new Error(`Page not found: ${name}`);
        return loader();
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <ThemeProvider>
                <I18nProvider>
                    <TooltipProvider>
                        <App {...props} />
                        <PageLoader />
                    </TooltipProvider>
                </I18nProvider>
            </ThemeProvider>,
        );
    },
});
