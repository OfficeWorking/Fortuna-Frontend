import { Check, ChevronDown, Edit2, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { RoleAccessLevel } from "@/constants/authConstants";
import type { ColumnDef } from "@/components/shared/AppTable";
import type { StaffMember } from "@/types";

// Page: admin/Staff.tsx - Parameterized columns mapping
export const getAdminStaffColumns = (
    userRole: string | undefined,
    roles: any,
    onAccessChange: (id: string, newRole: any) => void,
    onDHChange: (id: string, isDepartmentHead: boolean) => void,
    onEditClick: (item: StaffMember) => void,
    onActivityLogClick: (item: StaffMember) => void,
    onReferAnyClientChange?: (id: string, canReferAnyClient: boolean) => void,
    onTeamGrantChange?: (id: string, canGrantTeamClientAccess: boolean) => void
): ColumnDef<StaffMember>[] => [
    { 
        header: "Name", 
        accessorKey: "fullName", 
        headerClassName: "pl-6", 
        cellClassName: "pl-6 font-medium text-gray-900", 
        gridWidth: "minmax(150px, 1.5fr)", 
        sortable: true, 
        cell: (item) => (
            <div className="flex items-center gap-2">
                <span>{item.fullName}</span>
                {item.userStatus === "INACTIVE" && (
                    <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide rounded-md bg-red-100 text-red-600 border border-red-200 uppercase">
                        Inactive
                    </span>
                )}
            </div>
        ) 
    },
    { header: "Email", accessorKey: "email", gridWidth: "minmax(200px, 2.5fr)", sortable: true },
    {
        header: "Department",
        cell: (item) => item.departments?.map((d: any) => d.departmentName).join(", ") || "N/A",
        exportValue: (item) => item.departments?.map((d: any) => d.departmentName).join(", ") || "N/A",
        gridWidth: "minmax(120px, 1fr)",
        sortable: true,
        sortKey: "departments"
    },
    {
        header: "Services",
        cell: (item) => item.services?.map((s: any) => s.serviceName).join(", ") || "N/A",
        exportValue: (item) => item.services?.map((s: any) => s.serviceName).join(", ") || "N/A",
        gridWidth: "minmax(120px, 1fr)",
        sortable: true,
        sortKey: "services"
    },
    {
        header: "Role",
        gridWidth: "minmax(180px, 1.5fr)",
        sortable: true,
        sortKey: "role",
        exportValue: (item) => `${item.role}${item.isDepartmentHead ? ' (DH)' : ''}`,
        cell: (item) => {
            const canManageRoles = userRole === roles.SUPER_ADMIN && item.role !== roles.SUPER_ADMIN;
            const canManageDH = (userRole === roles.SUPER_ADMIN || userRole === roles.ADMIN) && item.role !== roles.SUPER_ADMIN;
            
            if (canManageDH) {
                return (
                    <div className="flex items-center gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 gap-2 font-medium hover:bg-gray-100 rounded-lg">
                                    {item.role}
                                    <ChevronDown className="w-4 h-4 text-gray-400" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48 rounded-xl border-gray-100 shadow-xl">
                                {canManageRoles && (
                                    <>
                                        <DropdownMenuItem
                                            onClick={() => onAccessChange(item.id, "STAFF")}
                                            className="gap-2 focus:bg-[#2B87C2]/5 focus:text-[#2B87C2] cursor-pointer"
                                        >
                                            <div className={cn("shrink-0 w-4 h-4 border rounded flex items-center justify-center transition-colors", item.role === "STAFF" ? "bg-[#1E1B4B] border-[#1E1B4B]" : "border-gray-300")}>
                                                {item.role === "STAFF" && <Check className="w-3 h-3 text-white" />}
                                            </div>
                                            Staff
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => onAccessChange(item.id, "ADMIN")}
                                            className="gap-2 focus:bg-[#2B87C2]/5 focus:text-[#2B87C2] cursor-pointer"
                                        >
                                            <div className={cn("shrink-0 w-4 h-4 border rounded flex items-center justify-center transition-colors", item.role === "ADMIN" ? "bg-[#1E1B4B] border-[#1E1B4B]" : "border-gray-300")}>
                                                {item.role === "ADMIN" && <Check className="w-3 h-3 text-white" />}
                                            </div>
                                            Admin
                                        </DropdownMenuItem>
                                    </>
                                )}
                                <DropdownMenuItem
                                    onClick={() => onDHChange(item.id, !item.isDepartmentHead)}
                                    className={cn("gap-2 focus:bg-[#2B87C2]/5 focus:text-[#2B87C2] cursor-pointer", canManageRoles && "mt-1 pt-2 border-t border-gray-100")}
                                >
                                    <div className={cn("shrink-0 w-4 h-4 border rounded flex items-center justify-center transition-colors", item.isDepartmentHead ? "bg-[#73C14F] border-[#73C14F]" : "border-gray-300")}>
                                        {item.isDepartmentHead && <Check className="w-3 h-3 text-white" />}
                                    </div>
                                    Departmental Head
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        {item.isDepartmentHead && (
                            <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide rounded-md bg-[#73C14F]/10 text-[#73C14F] border border-[#73C14F]/20 uppercase">
                                DH
                            </span>
                        )}
                    </div>
                );
            }
            return (
                <div className="flex items-center gap-2">
                    <span>{item.role}</span>
                    {item.isDepartmentHead && (
                        <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide rounded-md bg-[#73C14F]/10 text-[#73C14F] border border-[#73C14F]/20 uppercase">
                            DH
                        </span>
                    )}
                </div>
            );
        }
    },
    {
        // Admin switch: grants a staff member "view all clients" (All Clients tab +
        // full referral search). Also reflects grants a department head made to their
        // team. Only meaningful for STAFF (admins already can), so non-staff rows show a dash.
        header: "Client Access",
        headerClassName: "text-center",
        cellClassName: "text-center",
        gridWidth: "130px",
        exportValue: (item) => (item.canReferAnyClient ? "Yes" : "No"),
        cell: (item) => {
            const canManage = RoleAccessLevel[userRole as keyof typeof RoleAccessLevel] >= RoleAccessLevel["ADMIN"];
            const isStaff = item.role === "STAFF";
            if (!isStaff) return <span className="text-gray-300">—</span>;
            if (!canManage || !onReferAnyClientChange) {
                return (
                    <span className={cn("text-xs font-semibold", item.canReferAnyClient ? "text-[#73C14F]" : "text-gray-400")}>
                        {item.canReferAnyClient ? "Yes" : "No"}
                    </span>
                );
            }
            return (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={!!item.canReferAnyClient}
                            onClick={() => onReferAnyClientChange(item.id, !item.canReferAnyClient)}
                            className={cn(
                                "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
                                item.canReferAnyClient ? "bg-[#73C14F]" : "bg-gray-300"
                            )}
                        >
                            <span
                                className={cn(
                                    "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
                                    item.canReferAnyClient ? "translate-x-4" : "translate-x-0.5"
                                )}
                            />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>
                        {item.canReferAnyClient
                            ? "Can search all clients in a referral — click to revoke"
                            : "Let this staff member search all clients in a referral"}
                    </TooltipContent>
                </Tooltip>
            );
        }
    },
    {
        // Admin switch, department-heads only: may this head grant client access to
        // their own team members. Non-DH rows show a dash (they have no team to manage).
        header: "Team Access",
        headerClassName: "text-center",
        cellClassName: "text-center",
        gridWidth: "120px",
        exportValue: (item) => (item.isDepartmentHead ? (item.canGrantTeamClientAccess ? "Yes" : "No") : "—"),
        cell: (item) => {
            const canManage = RoleAccessLevel[userRole as keyof typeof RoleAccessLevel] >= RoleAccessLevel["ADMIN"];
            if (!item.isDepartmentHead) return <span className="text-gray-300">—</span>;
            if (!canManage || !onTeamGrantChange) {
                return (
                    <span className={cn("text-xs font-semibold", item.canGrantTeamClientAccess ? "text-[#73C14F]" : "text-gray-400")}>
                        {item.canGrantTeamClientAccess ? "Yes" : "No"}
                    </span>
                );
            }
            return (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={!!item.canGrantTeamClientAccess}
                            onClick={() => onTeamGrantChange(item.id, !item.canGrantTeamClientAccess)}
                            className={cn(
                                "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
                                item.canGrantTeamClientAccess ? "bg-[#73C14F]" : "bg-gray-300"
                            )}
                        >
                            <span
                                className={cn(
                                    "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
                                    item.canGrantTeamClientAccess ? "translate-x-4" : "translate-x-0.5"
                                )}
                            />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>
                        {item.canGrantTeamClientAccess
                            ? "Can manage their team's client access — click to revoke"
                            : "Let this department head manage their team's client access"}
                    </TooltipContent>
                </Tooltip>
            );
        }
    },
    {
        header: "Actions",
        headerClassName: "text-center pr-6",
        cellClassName: "text-center pr-6",
        gridWidth: "160px",
        cell: (item) => (
            <div className="flex items-center justify-center gap-2">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="outline"
                            onClick={() => onEditClick(item)}
                            className="h-8 gap-2 px-3 border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50 text-gray-600"
                        >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span className="hidden xl:inline">Edit</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Edit Staff</p>
                    </TooltipContent>
                </Tooltip>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            onClick={() => onActivityLogClick(item)}
                            className="h-8 gap-2 px-3 bg-linear-to-r from-[#2B87C2] to-[#73C14F] hover:opacity-90 text-white rounded-xl text-xs font-bold"
                        >
                            <History className="w-3.5 h-3.5" />
                            <span className="hidden xl:inline">Activity Log</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Activity Log</p>
                    </TooltipContent>
                </Tooltip>
            </div>
        )
    }
];
