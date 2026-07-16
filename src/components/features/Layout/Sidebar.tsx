import {
    LayoutDashboard,
    Users,
    UserCircle,
    UploadCloud,
    MessageSquare,
    Calendar,
    HelpCircle,
    ArrowLeft,

    BookOpen,
    Briefcase,
    Ticket,
    Users2,
    FileText,
    FileOutput,
    Mail,
} from "lucide-react";
import {
    Sidebar as ShadcnSidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/auth";
import { roles, RoleAccessLevel } from "@/constants/authConstants";

const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", id: "dashboard", path: "/dashboard" },
    { icon: Users, label: "My Referrals", id: "referrals", path: "/referrals" },
    { icon: UserCircle, label: "Clients", id: "clients", path: "/clients" },
    // { icon: Briefcase, label: "Hubspot Deals", id: "hubspot-deals", path: "/hubspot-deals" },
    { icon: BookOpen, label: "Activity Log", id: "activity-log", path: "/activity-log" },
    { icon: UploadCloud, label: "Uploads", id: "uploads", path: "/uploads" },
    { icon: MessageSquare, label: "Messages", id: "messages", path: "/messages" },
    { icon: Calendar, label: "Calendar", id: "calendar", path: "/calendar" },
    { icon: FileOutput, label: "My Reports", id: "my-reports", path: "/my-reports" },
];

const adminMenuItems = [
    { icon: Users2, label: "Staff", id: "staff", path: "/admin/staff" },
    { icon: UserCircle, label: "All Clients", id: "admin-clients", path: "/admin/clients" },
    { icon: Briefcase, label: "All Hubspot Deals", id: "admin-hubspot-deals", path: "/admin/hubspot-deals" },
    { icon: Users, label: "Referrals", id: "referrals", path: "/admin/referrals" },
    { icon: Briefcase, label: "Departments & Services", id: "departments", path: "/admin/departments" },
    { icon: Ticket, label: "Tickets", id: "tickets", path: "/admin/tickets" },
    { icon: FileText, label: "All Reports", id: "all-reports", path: "/admin/all-reports" },
    { icon: Mail, label: "Email & Notifications", id: "email-triggers", path: "/admin/email-triggers" },
];

const bottomItems: any = [
    { icon: HelpCircle, label: "Support", id: "support", path: "/support" },
    // { icon: Settings, label: "Settings", id: "settings", path: "/settings" },
];

export default function Sidebar() {
    const { state, toggleSidebar } = useSidebar();
    const location = useLocation();
    const isCollapsed = state === "collapsed";
    const { viewMode } = useAuthStore();

    const renderMenuItem = (item: typeof menuItems[0]) => {
        const isActive = location.pathname.startsWith(item.path);
        return (
            <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.label}
                    asChild
                    className={cn(
                        "w-full text-gray-600 flex items-center gap-3 px-3 py-3 xl:py-4 rounded-xl transition-all duration-200 group",
                        isActive
                            ? "bg-linear-to-r from-[#2B87C2] to-[#73C14F] text-white shadow-md hover:bg-linear-to-r hover:from-[#2B87C2] hover:to-[#73C14F] hover:text-white"
                            : " hover:bg-gray-50"
                    )}
                >
                    <Link to={item.path}>
                        <item.icon className={cn(
                            "h-5 w-5 shrink-0 transition-colors",
                            isActive ? "text-white" : "text-gray-500 group-hover:text-gray-900"
                        )} />
                        <span className={cn("font-medium text-sm", isActive ? "text-white" : "text-gray-500 ")}>{item.label}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        );
    };

    return (
        <ShadcnSidebar
            collapsible="icon"
            className="!top-16 !h-[calc(100vh-4rem)] border-r border-gray-100 bg-white"
        >
            <SidebarHeader className={cn(
                "py-4 border-b border-gray-100 flex flex-row items-center overflow-hidden transition-all duration-300 ease-in-out justify-start",
                isCollapsed ? "pl-4" : "pl-4"
            )}>
                <div
                    onClick={() => toggleSidebar()}
                    className="flex items-center justify-center cursor-pointer h-6 w-6 hover:bg-gray-100 border border-black rounded-full transition-colors group"
                >
                    <ArrowLeft
                        className={cn(
                            "h-4 w-4 text-gray-500 transition-transform duration-300 ease-in-out",
                            isCollapsed && "rotate-180"
                        )}
                    />
                </div>
            </SidebarHeader>

            <SidebarContent className="px-3 py-4">
                <SidebarMenu>
                    {menuItems.filter(item => {
                        // Hide "My Referrals" and "Clients" for SUPER_ADMIN
                        if (viewMode === roles.SUPER_ADMIN && (item.id === "referrals" || item.id === "clients")) {
                            return false;
                        }
                        return true;
                    }).map(renderMenuItem)}

                    {/* Admin Section */}
                    {viewMode && RoleAccessLevel[viewMode] >= RoleAccessLevel[roles.ADMIN] && (
                        <>
                            <div className="mt-8 mb-4 px-4">
                                <div className="h-px bg-gray-100 w-full mb-4" />
                                {!isCollapsed && (
                                    <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">
                                        Manage
                                    </span>
                                )}
                            </div>
                            {adminMenuItems.map(renderMenuItem)}
                        </>
                    )}
                </SidebarMenu>
            </SidebarContent>

            <SidebarFooter className="px-3 pb-6 border-t border-gray-50 pt-4">
                <SidebarMenu>
                    {bottomItems.map(renderMenuItem)}
                </SidebarMenu>
            </SidebarFooter>
        </ShadcnSidebar>
    );
}
