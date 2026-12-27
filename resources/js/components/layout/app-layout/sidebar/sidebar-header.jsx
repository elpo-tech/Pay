import { SidebarHeader } from "@/components/ui/sidebar";
import { cn } from "@/utils";
import { Link } from "@inertiajs/react";
export default function AppSidebarHeader({ showContent }) {
    return (
        <SidebarHeader className="px-5 pt-5 pb-8">
            <Link
                href="/dashboard"
                className={cn(
                    "flex items-center",
                    !showContent ? "justify-center" : "justify-start",
                )}
            >
                {showContent ? (
                    <>
                        <img
                            className="h-20 w-auto dark:hidden"
                            src="/images/logo/logo.svg"
                            alt="ELPO PAY"
                        />
                        <img
                            className="hidden h-20 w-auto dark:block"
                            src="/images/logo/logo-dark.svg"
                            alt="ELPO PAY"
                        />
                    </>
                ) : (
                    <>
                        <img
                            src="/images/logo/logo-icon.svg"
                            alt="ELPO PAY"
                            className="size-8 dark:hidden"
                        />
                        <img
                            src="/images/logo/logo-white.svg"
                            alt="ELPO PAY"
                            className="hidden size-8 dark:block"
                        />
                    </>
                )}
            </Link>
        </SidebarHeader>
    );
}
