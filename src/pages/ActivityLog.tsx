// import { ChevronDown, Calendar as CalendarIcon } from "lucide-react";
// import { Button } from "@/components/ui/button";
import { AppTable } from "@/components/shared/AppTable";
import { useGetStaffActivityLogsMutation } from "@/hooks/mutations/activityLogMutations";
import { getStaffActivityLogs } from "@/api/activityLogAPI";
import { useAuthStore } from "@/stores/auth";
import { useEffect } from "react";
import { useTableState } from "@/hooks/useTableState";
import { activityLogColumns } from "@/constants/activityLogConstants";

export default function ActivityLogPage() {
    const { currentUser } = useAuthStore();
    const { state, updateState } = useTableState();
    const { mutate: fetchLogs, data, isPending: isLoading, error } = useGetStaffActivityLogsMutation();

    useEffect(() => {
        if (currentUser?.userId) {
            fetchLogs({ staffId: currentUser.userId, tableParams: state });
        }
    }, [currentUser?.userId, fetchLogs, state]);

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        const res = await getStaffActivityLogs({ staffId: currentUser?.userId || "", tableParams: fullParams });
        return res?.items || [];
    };

    if (error) {
        return <div className="p-6 text-red-500">Failed to load activity logs.</div>;
    }

    return (
        <div className="space-y-6 w-full flex-1 min-h-0 overflow-y-scroll p-2 flex flex-col">
            <div className="flex flex-col justify-start w-full mt-4">
                <div className="flex-1 min-h-0 flex flex-col mx-2 w-full relative">
                    <AppTable isLoading={isLoading} isFetching={isLoading}
                            data={data?.items || []} 
                            fetchFullData={fetchFullData}
                            columns={activityLogColumns} 
                            emptyMessage="No activity logs found." 
                            onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                            sortBy={state.sortBy}
                            sortOrder={state.sortOrder}
                            search={state.search}
                            onSearchChange={(value) => updateState({ search: value })}
                            searchPlaceholder="Search activity content..."
                            filterConfigs={[
                                {
                                    key: "activityType",
                                    placeholder: "Activity Type",
                                    options: [
                                        { label: "Auth", value: "AUTH" },
                                        { label: "User Management", value: "USER_MANAGEMENT" },
                                        { label: "Department Management", value: "DEPARTMENT_MANAGEMENT" },
                                        { label: "Service Management", value: "SERVICE_MANAGEMENT" },
                                        { label: "Document Management", value: "DOCUMENT_MANAGEMENT" },
                                        { label: "Referral Flow", value: "REFERRAL_FLOW" },
                                        { label: "Ticket Management", value: "TICKET_MANAGEMENT" },
                                        { label: "System Config", value: "SYSTEM_CONFIG" },
                                        { label: "Reports", value: "REPORTS" },
                                    ]
                                },
                                {
                                    key: "actionType",
                                    placeholder: "Action Type",
                                    options: [
                                        { label: "Create", value: "CREATE" },
                                        { label: "Update", value: "UPDATE" },
                                        { label: "Delete", value: "DELETE" },
                                        { label: "Login", value: "LOGIN" },
                                    ]
                                },
                                {
                                    key: "context",
                                    placeholder: "Service/Context",
                                    options: [
                                        { label: "User", value: "USER" },
                                        { label: "Document", value: "DOCUMENT" },
                                        { label: "Report", value: "REPORT" },
                                        { label: "Department", value: "DEPARTMENT" },
                                        { label: "Service", value: "SERVICE" },
                                        { label: "Ticket", value: "TICKET" },
                                        { label: "System", value: "SYSTEM" },
                                        { label: "Referral", value: "REFERRAL" },
                                    ]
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
                            pagination={data?.pagination ? {
                                currentPage: data.pagination.currentPage,
                                totalPages: data.pagination.totalPages,
                                limit: state.limit,
                                onPageChange: (page) => updateState({ page }),
                                onLimitChange: (limit) => updateState({ limit, page: 1 })
                            } : undefined}
                            tableName="ActivityLog"
                        />
                </div>
            </div>
        </div>
    );
}
