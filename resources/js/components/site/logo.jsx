import { Link } from "@inertiajs/react";
import { cn } from "@/utils";

export default function Logo({ className }) {
    return (
        <Link href="/" className={cn("inline-block", className)}>
            {/* Light mode: the dark-coloured logo */}
            <img
                src="/images/logo/logo-icon.svg"
                alt="ELPO PAY"
                className="block size-20 dark:hidden"
            />
            {/* Dark mode: the light-coloured logo */}
            <img
                src="/images/logo/logo-white.svg"
                alt="ELPO PAY"
                className="hidden size-20 dark:block"
            />
        </Link>
    );
}
