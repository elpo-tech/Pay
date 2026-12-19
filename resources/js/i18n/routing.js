export const routing = {
  locales: ["en", "ar", "es", "de"],
  defaultLocale: "en",
};
export const isLocale = (v) => routing.locales.includes(v);
const RTL_LOCALES = ["ar"];
/** Kept here (not in languages.ts) so config.ts doesn't pull in the icon barrel. */
export const isRtl = (locale) => RTL_LOCALES.includes(locale);
