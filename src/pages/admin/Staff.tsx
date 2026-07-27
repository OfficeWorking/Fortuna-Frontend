import { useEffect } from "react";
import { useManageAdminRightsMutation, useSetReferAnyClientAccessMutation, useSetTeamGrantAccessMutation } from "@/hooks/mutations/userMutations";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AppTable } from "@/components/shared/AppTable";
import { getAllStaff } from "@/api/userAPI";

import { openModal } from "@/stores/modalStore";
import { CreateStaffModal } from "@/components/features/admin/CreateStaffModal";
import { UpdateStaffModal } from "@/components/features/admin/UpdateStaffModal";
import { ActivityLogModal } from "@/components/features/admin/ActivityLogModal";
import { getAdminStaffColumns } from "@/constants/staffConstants";
import { useGetAllStaffQuery } from "@/hooks/queries/userQueries";
import { useUserStore, setStaffList, setRefetchStaff } from "@/stores/userStore";
import { useAuthStore } from "@/stores/auth";
import { roles } from "@/constants/authConstants";
import { useGetAllDepartmentsQuery } from "@/hooks/queries/departmentQueries";
import { useGetAllServicesQuery } from "@/hooks/queries/serviceQueries";
import { useTableState } from "@/hooks/useTableState";



export default function Staff() {
    // Default the list to A–Z by name; clicking a column header still overrides it.
    const { state, updateState } = useTableState(10, { sortBy: "fullName", sortOrder: "asc" });
    const { data: queryResponse, isPending, isFetching, refetch: manualRefetch } = useGetAllStaffQuery(state);

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        const res = await getAllStaff(fullParams);
        return res?.data?.staffs || [];
    };
    const { data: deptsRes } = useGetAllDepartmentsQuery();
    const { data: servicesRes } = useGetAllServicesQuery();
    const staffList = useUserStore((state) => state.staffList);
    const refetchStaff = useUserStore((state) => state.refetchStaff);

    useEffect(() => {
        if (refetchStaff) {
            manualRefetch();
        }
        if (queryResponse?.data?.staffs) {
            setStaffList(queryResponse.data.staffs);
            if (refetchStaff) setRefetchStaff(false);
        }
    }, [queryResponse, refetchStaff, manualRefetch]);

    const { userRole } = useAuthStore();

    // Mutation to manage admin rights
    const { manageAdminRightsMutation } = useManageAdminRightsMutation({
        onSuccess: () => {
            toast.success("Staff role updated successfully");
            if (refetchStaff) {
                manualRefetch();
            } else {
                setRefetchStaff(true);
            }
        }
    });


    const handleAccessChange = (id: string, newRole: any) => {
        manageAdminRightsMutation.mutate({ userId: id, newRole });
    };

    const handleDHChange = (id: string, isDepartmentHead: boolean) => {
        manageAdminRightsMutation.mutate({ userId: id, isDepartmentHead });
    };

    // Per-staff "search any client in a referral" grant (admin/super-admin only).
    const { setReferAnyClientAccessMutation } = useSetReferAnyClientAccessMutation({
        onSuccess: (data) => {
            toast.success(data?.data?.msg || "Referral access updated");
            if (refetchStaff) {
                manualRefetch();
            } else {
                setRefetchStaff(true);
            }
        }
    });

    const handleReferAnyClientChange = (id: string, canReferAnyClient: boolean) => {
        setReferAnyClientAccessMutation.mutate({ userId: id, canReferAnyClient });
    };

    // Department-head "may manage their team's client access" grant (admin only).
    const { setTeamGrantAccessMutation } = useSetTeamGrantAccessMutation({
        onSuccess: (data) => {
            toast.success(data?.data?.msg || "Team access updated");
            if (refetchStaff) {
                manualRefetch();
            } else {
                setRefetchStaff(true);
            }
        }
    });

    const handleTeamGrantChange = (id: string, canGrantTeamClientAccess: boolean) => {
        setTeamGrantAccessMutation.mutate({ userId: id, canGrantTeamClientAccess });
    };

    const columns = getAdminStaffColumns(
        userRole || undefined,
        roles,
        handleAccessChange,
        handleDHChange,
        (item) => openModal(<UpdateStaffModal staff={item} />, `Update Staff - ${item.fullName}`, "Modify staff details", "700px"),
        (item) => openModal(<ActivityLogModal staffId={item.id} />, `Activity Log - ${item.fullName}`, "View recent activity records", "800px"),
        handleReferAnyClientChange,
        handleTeamGrantChange
    );

    return (
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden space-y-4 p-2 w-full">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <div className="space-y-1">
                    <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Staff List</h1>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        onClick={() => openModal(<CreateStaffModal />, "Create Staff", "Add a new staff member", "700px")}
                        className="bg-linear-to-r from-[#2B87C2] to-[#73C14F] hover:opacity-90 text-white px-6 rounded-xl h-11 transition-all"
                    >
                        + {" "} Create Staff
                    </Button>
                </div>
            </div>

            {/* Table */}
            <AppTable 
                isLoading={isPending}
                isFetching={isFetching}
                data={staffList || []} 
                fetchFullData={fetchFullData}
                columns={columns} 
                emptyMessage="No staff members found." 
                onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                sortBy={state.sortBy}
                sortOrder={state.sortOrder}
                search={state.search}
                onSearchChange={(value) => updateState({ search: value })}
                searchPlaceholder="Search staff..."
                filterConfigs={[
                    {
                        key: "role",
                        placeholder: "Role",
                        options: [
                            { label: "Staff", value: "STAFF" },
                            { label: "Admin", value: "ADMIN" },
                            { label: "Super Admin", value: "SUPER_ADMIN" },
                        ]
                    },
                    {
                        key: "departments",
                        placeholder: "Department",
                        options: (deptsRes?.data?.depts || []).filter((d: any) => d.isActive && d.departmentName !== "Admin").map((d: any) => ({ label: d.departmentName, value: d.departmentName }))
                    },
                    {
                        key: "services",
                        placeholder: "Service",
                        options: (servicesRes?.data?.services || []).map((s: any) => ({ label: s.serviceName, value: s.serviceName }))
                    }
                ]}
                filters={state.filters}
                onFilterChange={(key, value) => {
                    updateState({
                        filters: { [key]: value }
                    });
                }}
                onClearFilters={() => {
                    const clearedFilters: Record<string, string> = {};
                    Object.keys(state.filters || {}).forEach(k => {
                        clearedFilters[k] = "";
                    });
                    updateState({ filters: clearedFilters });
                }}
                pagination={queryResponse?.data?.pagination ? {
                    currentPage: queryResponse.data.pagination.currentPage,
                    totalPages: queryResponse.data.pagination.totalPages,
                    limit: state.limit,
                    onPageChange: (page) => updateState({ page }),
                    onLimitChange: (limit) => updateState({ limit, page: 1 })
                } : undefined}
                tableName="Staff"
            />
        </div>
    );
}
