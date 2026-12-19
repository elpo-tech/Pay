import { cn } from "@/utils";
import { Link } from "@inertiajs/react";
import { SITE } from "@/config/site";

export default function Logo({ className, light = false }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)}>
      <img src="/images/logo/auth-logo.svg" alt="" className="size-60" />
      
    </Link>
  );
}
