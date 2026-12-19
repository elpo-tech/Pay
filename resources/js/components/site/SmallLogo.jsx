import { cn } from "@/utils";
import { Link } from "@inertiajs/react";
import { SITE } from "@/config/site";

export default function SmallLogo({ className, light = false }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)}>
      <img src="/images/logo/logo-icon.svg" alt="" className="size-15" />
      <span
        className={cn(
          "text-xl font-semibold tracking-tight",
          light ? "text-white" : "text-gray-900 dark:text-white",
        )}
      >
        {SITE.name}
      </span>
    </Link>
  );
}
