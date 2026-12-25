import GridShape from "@/components/shared/grid-shape";
import { Link } from "@inertiajs/react";
import ThemeToggler from "./theme-toggler";
import Logo from "@/components/site/auth-logo";
import FlashNotice from "@/components/shared/flash-notice";
export default function AuthLayout({ children }) {
  return (
    <div className="relative z-1 bg-white p-6 sm:p-0 dark:bg-gray-900">
      <div className="relative flex h-screen w-full flex-col justify-center sm:p-0 lg:flex-row dark:bg-gray-900">
        <FlashNotice />
        {children}
        <div className="relative hidden h-full w-full items-center justify-center bg-brand-950 lg:grid lg:w-1/2 dark:bg-white/5">
          <div className="z-1 flex h-full items-center justify-center">
            <GridShape />

            <div className="flex max-w-xs flex-col items-center">
              <Link href="/" className="mb-4 block">
                <Logo
                />
              </Link>
              <p className="text-center text-gray-400 dark:text-white/60">
               Get started in just a few minutes — with helpful guides and support if you need it.
              </p>
            </div>
          </div>
        </div>

        
      </div>
    </div>
  );
}
