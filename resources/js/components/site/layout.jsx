import SiteFooter from "./footer";
import SiteHeader from "./header";

export default function SiteLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-gray-700 dark:bg-gray-900 dark:text-gray-300">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
