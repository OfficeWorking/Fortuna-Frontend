import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import TopBar from "./TopBar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppModal } from "@/components/shared/AppModal";
import { useEffect } from "react";
import { openModal } from "@/stores/modalStore";
import { useReferralStore } from "@/stores/referralStore";
import { AddReferral } from "@/components/features/Referrals/AddReferral";

export default function MainLayout() {
    const { isMandatoryFlow } = useReferralStore();

    useEffect(() => {
        if (isMandatoryFlow) {
            openModal(<AddReferral isMandatoryFlow={true} />, "Create Referral", "", "1200px", "", true, true);
        }
    }, [isMandatoryFlow]);
    return (
        <div className="h-screen flex flex-col overflow-hidden bg-[#F9FAFB]">
            <TopBar />
            <SidebarProvider>
                <div className="flex flex-1 overflow-hidden relative">
                    <Sidebar />
                    <SidebarInset className="flex-1 flex flex-col overflow-hidden bg-[#F9FAFB]">
                        <Header />
                        <main className="flex-1 flex flex-col overflow-y-scroll p-2 pb-8 lg:p-4 lg:pb-12 w-full mx-auto custom-scrollbar">
                            <Outlet />
                        </main>
                    </SidebarInset>
                </div>
            </SidebarProvider>
            <AppModal />
        </div>
    );
}
