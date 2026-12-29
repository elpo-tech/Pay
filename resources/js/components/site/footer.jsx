import { FOOTER_COLUMNS, LINKS, SITE } from "@/config/site";
import { FacebookIcon, InstagramIcon, XIcon, YoutubeIcon } from "./icons";
import Logo from "./logo-white";
import SmartLink from "./smart-link";
import { TikTokIcon } from "../../icons/TikTok";

const SOCIALS = [
    { label: "Facebook", href: LINKS.facebook, Icon: FacebookIcon },
    { label: "X", href: LINKS.x, Icon: TikTokIcon },
    { label: "Instagram", href: LINKS.instagram, Icon: InstagramIcon },
    { label: "YouTube", href: LINKS.youtube, Icon: YoutubeIcon },
];

export default function SiteFooter() {
    return (
        <footer className="bg-brand-950 text-gray-300">
            <div className="mx-auto max-w-(--breakpoint-2xl) px-4 py-14 sm:px-6">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
                    <div>
                        <Logo light />
                        <p className="mt-4 max-w-xs text-sm text-gray-400">
                            {SITE.tagline} Tickets, fundraising and voting in
                            one place, paid through M-Pesa.
                        </p>
                        <div className="mt-5 flex items-center gap-2">
                            {SOCIALS.map(({ label, href, Icon }) => (
                                <a
                                    key={label}
                                    href={href}
                                    aria-label={label}
                                    className="flex size-10 items-center justify-center rounded-full border border-white/15 text-gray-300 transition hover:bg-white/10 hover:text-white"
                                >
                                    <Icon className="size-4.5" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {FOOTER_COLUMNS.map((col) => (
                        <div key={col.title}>
                            <h3 className="text-sm font-semibold text-white">
                                {col.title}
                            </h3>
                            <ul className="mt-4 space-y-2.5">
                                {col.links.map((link) => (
                                    <li key={link.label}>
                                        <SmartLink
                                            href={link.href}
                                            className="text-sm text-gray-400 transition hover:text-white"
                                        >
                                            {link.label}
                                        </SmartLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        © {new Date().getFullYear()} {SITE.company}. All rights
                        reserved.
                    </p>
                    <ul className="flex flex-wrap gap-x-6 gap-y-2">
                        <li>
                            <SmartLink
                                href={LINKS.terms}
                                className="hover:text-white"
                            >
                                Terms
                            </SmartLink>
                        </li>
                        <li>
                            <SmartLink
                                href={LINKS.privacy}
                                className="hover:text-white"
                            >
                                Privacy notice
                            </SmartLink>
                        </li>
                        <li>
                            <SmartLink
                                href={LINKS.cookies}
                                className="hover:text-white"
                            >
                                Cookie policy
                            </SmartLink>
                        </li>
                    </ul>
                </div>
            </div>
        </footer>
    );
}
