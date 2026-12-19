import { Suspense } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "./config";
export default function I18nProvider({ children, fallback = null }) {
  return (
    <I18nextProvider i18n={i18n}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </I18nextProvider>
  );
}
