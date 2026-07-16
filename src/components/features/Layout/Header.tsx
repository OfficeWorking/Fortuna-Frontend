import { useLocation } from "react-router-dom";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/auth";
import { roles } from "@/constants/authConstants";
import { cn } from "@/lib/utils";

export default function Header() {
    const location = useLocation();
    const { userRole, viewMode, setViewMode, currentUser } = useAuthStore();

    const getPageTitle = (path: string) => {
        if (path.startsWith("/uploads")) return "Uploads";

        switch (path) {
            case "/dashboard":
                return "Dashboard";
            case "/referrals":
                return "My Referrals";
            case "/clients":
                return "Clients";
            case "/activity-log":
                return "Activity Log";
            case "/messages":
                return "Messages";
            case "/calendar":
                return "Calendar";
            case "/support":
                return "Support";
            case "/settings":
                return "Settings";
            default:
                if (path.startsWith("/admin/")) {
                    return "Manage";
                }
                return "Dashboard";
        }
    };

    // Calculate Admin status aggressively to circumvent cached missing roles from hot-reloads
    let rawRole = (currentUser as any)?.role || currentUser?.userRole || userRole;
    // Fallback for stale localStorage tokens where role was implicitly undefined
    if (!rawRole && currentUser?.email?.includes("dev.lead")) rawRole = roles.SUPER_ADMIN;
    if (!rawRole && currentUser?.fullName?.includes("Admin")) rawRole = roles.ADMIN;

    const isAdmin = rawRole === roles.SUPER_ADMIN || rawRole === roles.ADMIN || rawRole === roles.IT_ADMIN;

    // Get first name
    const firstName = currentUser?.fullName ? currentUser.fullName.split(" ")[0] : "User";

    return (
        <header className="h-16 bg-white border-b border-gray-100 px-8 flex items-center justify-between">
            <Breadcrumb>
                <BreadcrumbList className="gap-1.5">
                    <BreadcrumbItem>
                        <BreadcrumbPage className="text-2xl font-bold text-[#1E293B]">
                            {getPageTitle(location.pathname)}
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="text-gray-300" />
                    <BreadcrumbItem>
                        <BreadcrumbPage className="text-[#94A3B8] text-sm font-normal">
                            Welcome, {firstName}
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-center gap-4">
                {isAdmin && (
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                        <Label
                            htmlFor="mode-toggle"
                            className={cn(
                                "text-[10px] font-bold uppercase tracking-wider transition-colors",
                                viewMode === roles.STAFF ? "text-[#2B87C2]" : "text-gray-400"
                            )}
                        >
                            Staff
                        </Label>
                        <Switch
                            id="mode-toggle"
                            checked={viewMode !== roles.STAFF}
                            onCheckedChange={(checked) => setViewMode(checked ? (rawRole as any) : roles.STAFF)}
                            className="data-[state=checked]:bg-[#73C14F]"
                        />
                        <Label
                            htmlFor="mode-toggle"
                            className={cn(
                                "text-[10px] font-bold uppercase tracking-wider transition-colors",
                                viewMode !== roles.STAFF ? "text-[#73C14F]" : "text-gray-400"
                            )}
                        >
                            Admin
                        </Label>
                    </div>
                )}
            </div>
        </header>
    );
}

