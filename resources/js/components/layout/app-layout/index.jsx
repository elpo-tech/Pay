import FlashNotice from "@/components/shared/flash-notice";
import AppHeader from "@/components/layout/app-layout/header";
import AppSidebar from "@/components/layout/app-layout/sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function AppLayout({ children }) {
    return (
        <SidebarProvider>
            <FlashNotice />
            <AppSidebar />
            <SidebarInset className="min-w-0">
                <AppHeader />
                <div className="mx-auto w-full max-w-(--breakpoint-2xl) p-4 md:p-6">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
