import { LINKS, NAV } from "@/config/site";
import { useTheme } from "@/contexts";
import { cn } from "@/utils";
import { useState } from "react";
import ButtonLink from "./button-link";
import CtaButton from "./cta-button";
import SmallLogo from "./SmallLogo";
import {
    ChevronDownIcon,
    CloseIcon,
    MenuIcon,
    MoonIcon,
    SearchIcon,
    SunIcon,
} from "./icons";
import Logo from "./logo";
import SmartLink from "./smart-link";
import useAuthUser from "./use-auth-user";

// Desktop dropdown. Opens on hover and on keyboard focus.
function NavMenu({ menu, align = "start" }) {
    return (
        <div className="group relative">
            <button
                type="button"
                className="flex h-10 items-center gap-1 rounded-lg px-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
            >
                {menu.label}
                <ChevronDownIcon className="size-4 transition group-hover:rotate-180 group-focus-within:rotate-180" />
            </button>

            <div
                className={cn(
                    "invisible absolute top-full z-9 w-80 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100",
                    align === "end" ? "end-0" : "start-0",
                )}
            >
                <ul className="rounded-2xl border border-gray-200 bg-white p-2 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900">
                    {menu.items.map((item) => (
                        <li key={item.label}>
                            <SmartLink
                                href={item.href}
                                className="block rounded-xl px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5"
                            >
                                <span className="block text-sm font-medium text-gray-800 dark:text-white/90">
                                    {item.label}
                                </span>
                                <span className="block text-xs text-gray-500 dark:text-gray-400">
                                    {item.text}
                                </span>
                            </SmartLink>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

function ThemeButton() {
    const { toggleTheme } = useTheme();
    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label="Switch light or dark mode"
            className="flex size-10 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
        >
            <MoonIcon className="block size-5 dark:hidden" />
            <SunIcon className="hidden size-5 dark:block" />
        </button>
    );
}

export default function SiteHeader() {
    const user = useAuthUser();
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    return (
        <header className="sticky top-0 z-99 border-b border-gray-200 bg-white/95 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95">
            <div className="mx-auto grid h-16 max-w-(--breakpoint-2xl) grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6 lg:h-20">
                {/* Left: menu button (mobile) / search + Discover + Create (desktop) */}
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => setOpen((v) => !v)}
                        aria-label={open ? "Close menu" : "Open menu"}
                        aria-expanded={open}
                        className="flex size-10 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 lg:hidden dark:text-gray-300 dark:hover:bg-white/5"
                    >
                        {open ? <CloseIcon /> : <MenuIcon />}
                    </button>

                    <nav className="hidden items-center gap-1 lg:flex">
                        <SmartLink
                            href={LINKS.search}
                            className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                        >
                            <SearchIcon className="size-4.5" />
                            Search
                        </SmartLink>
                        <NavMenu menu={NAV.discover} />
                        <NavMenu menu={NAV.create} />
                    </nav>
                </div>

                {/* Centre: logo */}
                <div className="hidden sm:block">
                    <Logo className="h-auto w-auto" />
                </div>

                {/* Shows on small screens (< 640px), hidden on larger screens */}
                <div className="block sm:hidden">
                    <SmallLogo className="h-auto w-auto" />
                </div>

                {/* Right: About, Sign in, Get started */}
                <div className="flex items-center justify-end gap-1 sm:gap-2">
                    <div className="hidden lg:block">
                        <NavMenu menu={NAV.about} align="end" />
                    </div>
                    {!user && (
                        <SmartLink
                            href={LINKS.login}
                            className="hidden h-10 items-center rounded-lg px-3 text-sm font-medium text-gray-700 hover:bg-gray-100 sm:inline-flex dark:text-gray-300 dark:hover:bg-white/5"
                        >
                            Sign in
                        </SmartLink>
                    )}
                    <CtaButton className="px-3 sm:px-4" />
                </div>
            </div>

            {/* Mobile menu */}
            {open && (
                <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-gray-200 bg-white px-4 pt-2 pb-6 lg:hidden dark:border-gray-800 dark:bg-gray-900">
                    {Object.values(NAV).map((menu) => (
                        <div key={menu.label} className="py-3">
                            <p className="mb-1 px-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
                                {menu.label}
                            </p>
                            <ul>
                                {menu.items.map((item) => (
                                    <li key={item.label}>
                                        <SmartLink
                                            href={item.href}
                                            onClick={close}
                                            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
                                        >
                                            {item.label}
                                        </SmartLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <div className="flex items-center gap-3 border-t border-gray-200 pt-4 dark:border-gray-800">
                        {!user && (
                            <ButtonLink
                                href={LINKS.login}
                                variant="outline"
                                className="flex-1"
                                onClick={close}
                            >
                                Sign in
                            </ButtonLink>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
