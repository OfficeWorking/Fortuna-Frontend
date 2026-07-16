import { AppTable } from "@/components/shared/AppTable";
import { useGetAllReferralsQuery } from "@/hooks/api/useReferralQueries";
import { getAllReferrals } from "@/api/referralAPI";
import { useTableState } from "@/hooks/useTableState";
import { adminReferralColumns as columns } from "@/constants/referralConstants";

import { useGetTableFilterOptionsQuery } from "@/hooks/queries/filterQueries";
export default function Referrals() {
    const { state, updateState } = useTableState();
    const { data: referralsRes, isLoading, isFetching } = useGetAllReferralsQuery(state);
    const referralsData = referralsRes?.data?.referrals || [];
    const pagination = referralsRes?.data?.pagination;

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        const res = await getAllReferrals(fullParams);
        return res?.data?.referrals || [];
    };

    const { data: filterOptionsRes } = useGetTableFilterOptionsQuery("Referral");
    const filterOptions = filterOptionsRes?.data || {};

    return (
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden space-y-4 p-2 w-full">
            <div className="flex flex-col w-full py-3">
                <h2 className="text-xl lg:text-2xl font-bold text-[#1E293B]">Referrals</h2>
            </div>
            <div className="flex-1 min-h-0 flex flex-col relative">
                <AppTable 
                    isLoading={isLoading}
                    isFetching={isFetching}
                    data={referralsData} 
                    fetchFullData={fetchFullData}
                    columns={columns} 
                    emptyMessage="No referrals found." 
                    onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                    sortBy={state.sortBy}
                    sortOrder={state.sortOrder}
                    search={state.search}
                    onSearchChange={(value) => updateState({ search: value })}
                    searchPlaceholder="Search referrals..."
                    filterConfigs={[
                        {
                            key: "serviceName",
                            placeholder: "Service",
                            options: (filterOptions?.serviceName || []).map((val: string) => ({ label: val, value: val }))
                        },
                        {
                            key: "departmentName",
                            placeholder: "Department",
                            options: (filterOptions?.departmentName || []).map((val: string) => ({ label: val, value: val }))
                        },
                        {
                            key: "status",
                            placeholder: "Status",
                            options: (filterOptions?.status || [
                                "OPEN", "Enquiry Stage", "On Hold", "Appointment Schedule", 
                                "Qualified To Buy", "Decision Maker", "Bought In", 
                                "Contract Sent", "Invoiced", "Closed Won", "Closed Lost"
                            ]).map((val: string) => ({ label: val, value: val }))
                        },
                        {
                            key: "assignedToId",
                            placeholder: "Assignment Status",
                            options: [
                                { label: "Pending Assignment", value: "UNASSIGNED" }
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
                    pagination={pagination ? {
                        currentPage: pagination.currentPage,
                        totalPages: pagination.totalPages,
                        limit: state.limit,
                        onPageChange: (page) => updateState({ page }),
                        onLimitChange: (limit) => updateState({ limit, page: 1 })
                    } : undefined}
                    tableName="Referral"
                />
            </div>
        </div>
    );
}
