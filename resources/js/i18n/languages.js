// Direct imports (not the `@/icons` barrel) keep this module's graph small.
import UsFlagIcon from "@/icons/flag-us.svg?react";
import { isRtl, routing } from "./routing";
export const languages = [
  { id: "en", name: "English", shortName: "EN", FlagIcon: UsFlagIcon },
];
const defaultLanguage = languages.find((l) => l.id === routing.defaultLocale);
export const getLanguage = (locale) =>
  languages.find((l) => l.id === locale) ?? defaultLanguage;
export { isRtl };
