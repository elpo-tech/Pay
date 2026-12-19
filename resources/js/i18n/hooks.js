import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import i18n from "./config";
import { isLocale, routing } from "./routing";
/** Drop-in for next-intl `useTranslations(namespace?)`. */
export function useTranslations(namespace) {
  const { t } = useTranslation(undefined, { keyPrefix: namespace });
  return useMemo(() => (key, values) => t(key, values), [t]);
}
/** Drop-in for next-intl `useLocale()`. */
export function useLocale() {
  const { i18n: inst } = useTranslation();
  const lng = inst.resolvedLanguage;
  return isLocale(lng) ? lng : routing.defaultLocale;
}
/** Replaces `router.replace(pathname, { locale })`. */
export function useChangeLocale() {
  const { i18n: inst } = useTranslation();
  return useCallback((locale) => inst.changeLanguage(locale), [inst]);
}
/** Non-hook translator (chart option builders, utils) ~ next-intl `getTranslations`. */
export function getTranslations(namespace) {
  const t = i18n.getFixedT(null, null, namespace);
  return (key, values) => t(key, values);
}
