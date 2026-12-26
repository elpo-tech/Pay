import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useChangeLocale, useLocale, useTranslations } from "@/i18n";
import { getLanguage, languages } from "@/i18n/languages";
import {
  ChevronDownIcon,
  DollarIcon,
  GlobeIcon,
  InfoCircleIcon,
  LogOutIcon,
  TableIcon,
  UserCircleIcon,
  UsersIcon,
} from "@/icons";
import { cn } from "@/utils";
import { useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
export default function UserDropdown() {
  const t = useTranslations("userDropdown");
  const { auth } = usePage().props;
  const user = auth.user;
  const links = [
    ["My profile", "/profile", UserCircleIcon],
    ["Wallet and payouts", "/wallet", TableIcon],
    ...(user?.role === "admin"
      ? [["Organizers", "/admin/organizers", UsersIcon], ["Transactions", "/admin/transactions", DollarIcon]]
      : []),
  ];
  const locale = useLocale();
  const changeLocale = useChangeLocale();
  const pathname = usePage().url.split("?")[0];
  const [isOpen, setIsOpen] = useState(false);
  const currentLang = getLanguage(locale);
  const CurrentFlagIcon = currentLang.FlagIcon;
  const handleSelectLanguage = (id) => {
    changeLocale(id);
    router.visit(pathname, { replace: true });
  };
  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger className="dropdown-toggle flex items-center text-gray-700 dark:text-gray-400">
        <span className="me-3 flex size-11 items-center justify-center rounded-full bg-gray-100 dark:bg-white/10">
          <UserCircleIcon className="size-7" />
        </span>

        <span className="me-1 hidden text-sm font-medium sm:block">{user?.first_name}</span>

        <ChevronDownIcon
          className={cn(
            "size-5 text-gray-500 duration-200 dark:text-gray-400",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={12} className="w-65 p-3">
        <div className="px-3 py-2">
          <span className="block text-sm font-medium text-gray-700 dark:text-gray-400">
            {user?.name}
          </span>
          <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
            {user?.email}
          </span>
        </div>

        <DropdownMenuSeparator />

        {links.map(([label, href, Icon]) => (
          <DropdownMenuItem key={href} render={<Link href={href} />}>
            <Icon className="size-6" />
            {label}
          </DropdownMenuItem>
        ))}

        <DropdownMenuItem render={<a href="/" />}>
          <GlobeIcon className="size-6" />
          View website
        </DropdownMenuItem>

        <DropdownMenuItem render={<a href="/terms" target="_blank" rel="noreferrer" />}>
          <InfoCircleIcon className="size-6" />
          Terms and help
        </DropdownMenuItem>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <GlobeIcon className="size-6" />
            <span>{t("language")}</span>
            <Badge
              variant="light"
              color="gray"
              size="sm"
              className="ms-auto me-1 h-auto gap-1.5 border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-700 text-shadow-none dark:border-gray-800 dark:bg-white/3 dark:text-gray-300 dark:text-shadow-none [&>svg]:size-3.5"
            >
              <span>{currentLang.shortName}</span>
              <CurrentFlagIcon className="size-3.5 shrink-0 overflow-hidden rounded-full" />
            </Badge>
          </DropdownMenuSubTrigger>

          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-56 p-2">
              {languages.map((language) => {
                const isSelected = locale === language.id;
                const FlagIcon = language.FlagIcon;
                return (
                  <DropdownMenuItem
                    key={language.id}
                    onClick={() => handleSelectLanguage(language.id)}
                    className={cn(
                      "flex items-center justify-between gap-2",
                      isSelected &&
                        "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full transition-opacity",
                          isSelected
                            ? "bg-brand-500 opacity-100 dark:bg-brand-400"
                            : "opacity-0",
                        )}
                      />
                      <FlagIcon className="size-5 shrink-0 overflow-hidden rounded-full" />
                      <span className="truncate">{language.name}</span>
                    </span>

                    {language.badge && (
                      <Badge
                        variant="light"
                        color="warning"
                        className="rounded text-xs"
                      >
                        {language.badge}
                      </Badge>
                    )}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onClick={() => router.post("/logout")}>
          <LogOutIcon />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
