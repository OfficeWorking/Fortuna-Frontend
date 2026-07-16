import { useState } from "react";
import { PendingMeetingPopup } from "@/components/features/Dashboard/PendingMeetingPopup";
import { StaffDashboard } from "@/components/features/Dashboard/StaffDashboard";
import { DivisionHeadDashboard } from "@/components/features/Dashboard/DivisionHeadDashboard";
import { AdminDashboard } from "@/components/features/Dashboard/AdminDashboard";
import { useAuthStore } from "@/stores/auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Dashboard() {
    const { currentUser, viewMode } = useAuthStore();
    const [activeTab, setActiveTab] = useState<string>("primary");
    
    // Header.tsx updates viewMode based on the toggle and user's implicit permissions.
    // We should rely on viewMode to determine which dashboard to show.
    const effectiveRole = viewMode || currentUser?.userRole;
    
    const isDH = currentUser?.isDepartmentHead;

    const isAdminView = effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN";
    const isStaffView = effectiveRole === "STAFF" || effectiveRole === "DEPARTMENT_HEAD";

    const showStaffAndDHTabs = isStaffView && isDH;
    const showAdminAndDHTabs = isAdminView && isDH;

    return (
        <div className="space-y-6 p-2 relative w-full h-full overflow-y-auto custom-scrollbar">
            <PendingMeetingPopup />
            
            {showStaffAndDHTabs && (
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="mb-6 bg-white border border-gray-100 p-1 rounded-full shadow-sm inline-flex h-11">
                        <TabsTrigger value="primary" className="rounded-full data-[state=active]:bg-gradient-to-r from-[#2B87C2] to-[#73C14F] data-[state=active]:text-white data-[state=active]:shadow-md transition-all px-6">Staff View</TabsTrigger>
                        <TabsTrigger value="secondary" className="rounded-full data-[state=active]:bg-gradient-to-r from-[#2B87C2] to-[#73C14F] data-[state=active]:text-white data-[state=active]:shadow-md transition-all px-6">Departmental Head View</TabsTrigger>
                    </TabsList>
                    <TabsContent value="primary">
                        <StaffDashboard />
                    </TabsContent>
                    <TabsContent value="secondary">
                        <DivisionHeadDashboard />
                    </TabsContent>
                </Tabs>
            )}

            {showAdminAndDHTabs && (
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="mb-6 bg-white border border-gray-100 p-1 rounded-full shadow-sm inline-flex h-11">
                        <TabsTrigger value="primary" className="rounded-full data-[state=active]:bg-gradient-to-r from-[#2B87C2] to-[#73C14F] data-[state=active]:text-white data-[state=active]:shadow-md transition-all px-6">Admin View</TabsTrigger>
                        <TabsTrigger value="secondary" className="rounded-full data-[state=active]:bg-gradient-to-r from-[#2B87C2] to-[#73C14F] data-[state=active]:text-white data-[state=active]:shadow-md transition-all px-6">Departmental Head View</TabsTrigger>
                    </TabsList>
                    <TabsContent value="primary">
                        <AdminDashboard />
                    </TabsContent>
                    <TabsContent value="secondary">
                        <DivisionHeadDashboard />
                    </TabsContent>
                </Tabs>
            )}

            {!showStaffAndDHTabs && !showAdminAndDHTabs && (
                <>
                    {isAdminView ? <AdminDashboard /> : (isDH ? <DivisionHeadDashboard /> : <StaffDashboard />)}
                </>
            )}
        </div>
    );
}
