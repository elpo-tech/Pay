import { cn } from "@/utils";
import SmartLink from "./smart-link";

const VARIANTS = {
    primary:
        "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 focus-visible:ring-3 focus-visible:ring-brand-500/30",
    white: "bg-white text-gray-900 hover:bg-gray-100 focus-visible:ring-3 focus-visible:ring-white/40",
    outline:
        "border border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5",
    outlineLight:
        "border border-white/30 text-white hover:bg-white hover:text-brand-500",
};

const SIZES = {
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base",
};

export default function ButtonLink({
    variant = "primary",
    size = "md",
    className,
    ...props
}) {
    return (
        <SmartLink
            className={cn(
                "inline-flex items-center justify-center gap-2 rounded-[30px] font-medium whitespace-nowrap transition outline-none",
                VARIANTS[variant],
                SIZES[size],
                className,
            )}
            {...props}
        />
    );
}
