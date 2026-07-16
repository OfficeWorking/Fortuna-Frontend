import { AppTable } from "@/components/shared/AppTable";
import { useGetMyHubspotDealsQuery } from "@/hooks/api/useClientQueries";
import { useTableState } from "@/hooks/useTableState";
import { useGetTableFilterOptionsQuery } from "@/hooks/queries/filterQueries";
import type { HubspotDeal } from "@/types";
import { hubspotDealColumns as columns } from "@/constants/clientConstants";
import { getClientAPIUrl, buildQueryParams } from "@/utils/apiUtils";
import { requestApi } from "@/api/apiRequestClient";
import { httpMethods } from "@/constants/apiRequest";
import { format } from "date-fns";

const buildDealStageOptions = (rawStages: string[]) => {
    const mapper: Record<string, string> = {
        "appointmentscheduled": "Enquiry Stage",
        "qualifiedtobuy": "On Hold",
        "presentationscheduled": "Appointment Schedule",
        "decisionmakerboughtin": "Qualified To Buy",
        "contractsent": "Contract Sent",
        "closedwon": "Closed Won",
        "closedlost": "Closed Lost",
        "3467344581": "Closed Won",
        "3468505846": "Closed Lost"
    };

    const grouped: Record<string, string[]> = {};
    rawStages.forEach(val => {
        if (!val) return;
        const label = mapper[val] || val;
        if (!grouped[label]) {
            grouped[label] = [];
        }
        grouped[label].push(val);
    });

    return Object.entries(grouped).map(([label, vals]) => ({
        label,
        value: vals.join(',')
    }));
};

export default function HubspotDeals() {
    const { state, updateState } = useTableState();
    const { data: myDealsResponse, isLoading, isFetching } = useGetMyHubspotDealsQuery(state);

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        const queryStr = buildQueryParams(fullParams);
        const reqObj = {
            url: `${getClientAPIUrl()}/my-hubspot-deals?${queryStr}`,
            method: httpMethods.GET,
            tokenRequired: true,
        };
        const res = await requestApi(reqObj);
        const json = await res.json();
        return json.data?.deals?.map((deal: any) => ({
            dealName: deal.dealName || "-",
            pipeline: deal.pipeline || "-",
            dealStage: deal.dealStage || "-",
            amount: deal.amount ? `$${deal.amount}` : "-",
            services: deal.services || "-",
            hubspotCreatedAt: deal.hubspotCreatedAt ? format(new Date(deal.hubspotCreatedAt), "MM/dd/yyyy") : "-",
        })) || [];
    };

    const displayDeals: HubspotDeal[] = myDealsResponse?.deals?.map((deal: any) => ({
        dealName: deal.dealName || "-",
        pipeline: deal.pipeline || "-",
        dealStage: deal.dealStage || "-",
        amount: deal.amount ? `$${deal.amount}` : "-",
        services: deal.services || "-",
        hubspotCreatedAt: deal.hubspotCreatedAt ? format(new Date(deal.hubspotCreatedAt), "MM/dd/yyyy") : "-",
    })) || [];

    const pagination = myDealsResponse?.pagination;

    const { data: filterOptionsRes } = useGetTableFilterOptionsQuery("HubspotDeal");
    const filterOptions = filterOptionsRes?.data || {};

    return (
        <div className="space-y-2 pb-8 flex-1 min-h-0 overflow-y-scroll flex flex-col pt-6">
            <div className="px-6 border-b border-gray-200">
                <div className="flex space-x-8">
                    <button className="pb-3 text-sm font-medium border-b-2 transition-colors border-[#2B87C2] text-[#2B87C2]">
                        My Hubspot Deals
                    </button>
                </div>
            </div>

            <div className="flex flex-col flex-1 w-full px-6">
                <div className="flex-1 min-h-0 flex flex-col mt-4">
                    <AppTable isLoading={isLoading} isFetching={isFetching}
                            data={displayDeals} 
                            fetchFullData={fetchFullData}
                            columns={columns} 
                            emptyMessage="No Hubspot Deals found." 
                            onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                            sortBy={state.sortBy}
                            sortOrder={state.sortOrder}
                            search={state.search}
                            onSearchChange={(value) => updateState({ search: value })}
                            searchPlaceholder="Search deals..."
                            filterConfigs={[
                                {
                                    key: "services",
                                    placeholder: "Service",
                                    options: (filterOptions?.services || []).map((val: string) => ({ label: val, value: val }))
                                },
                                {
                                    key: "pipeline",
                                    placeholder: "Pipeline",
                                    options: (filterOptions?.pipeline || []).map((val: string) => ({ label: val, value: val }))
                                },
                                {
                                    key: "dealStage",
                                    placeholder: "Deal Stage",
                                    options: buildDealStageOptions(filterOptions?.dealStage || [])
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
                            tableName="HubspotDeal"
                        />
                </div>
            </div>
        </div>
    );
}
