import { Button } from "@/components/ui/button";
import {  RefreshCw } from "lucide-react";
import { AppTable } from "@/components/shared/AppTable";
import { useGetAllHubspotDealsQuery, useSyncHubspotDealsMutation } from "@/hooks/api/useClientQueries";
import { getClientAPIUrl, buildQueryParams } from "@/utils/apiUtils";
import { requestApi } from "@/api/apiRequestClient";
import { httpMethods } from "@/constants/apiRequest";
import { useTableState } from "@/hooks/useTableState";
import { useGetTableFilterOptionsQuery } from "@/hooks/queries/filterQueries";
import type { HubspotDeal } from "@/types";
import { adminHubspotDealColumns } from "@/constants/clientConstants";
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

export default function AdminHubspotDeals() {
    const { state, updateState } = useTableState();
    const syncDealsMutation = useSyncHubspotDealsMutation();
    const { data: dealsData, isLoading, isFetching } = useGetAllHubspotDealsQuery(state);

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        const queryStr = buildQueryParams(fullParams);
        const reqObj = {
            url: `${getClientAPIUrl()}/deals?${queryStr}`,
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
            hubspotOwnerName: deal.hubspotOwnerName || deal.hubspotOwnerId || "-",
            hubspotCreatedAt: deal.hubspotCreatedAt ? format(new Date(deal.hubspotCreatedAt), "MM/dd/yyyy") : "-",
        })) || [];
    };

    const deals = dealsData?.deals || [];
    const pagination = dealsData?.pagination;

    const { data: filterOptionsRes } = useGetTableFilterOptionsQuery("HubspotDeal");
    const filterOptions = filterOptionsRes?.data || {};

    const displayDeals: HubspotDeal[] = deals.map((deal: any) => ({
        dealName: deal.dealName || "-",
        pipeline: deal.pipeline || "-",
        dealStage: deal.dealStage || "-",
        amount: deal.amount ? `$${deal.amount}` : "-",
        services: deal.services || "-",
        hubspotOwnerName: deal.hubspotOwnerName || deal.hubspotOwnerId || "-",
        hubspotCreatedAt: deal.hubspotCreatedAt ? format(new Date(deal.hubspotCreatedAt), "MM/dd/yyyy") : "-",
    }));

    const columns = adminHubspotDealColumns;

    return (
        <div className="px-2 space-y-2 w-full flex-1 min-h-0 overflow-hidden flex flex-col">
            <div className="flex justify-between items-center py-4">
                <h1 className="text-xl lg:text-2xl font-bold text-gray-900">All Hubspot Deals</h1>
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => syncDealsMutation.mutate()}
                        disabled={syncDealsMutation.isPending}
                    >
                        {syncDealsMutation.isPending ? <></> : <RefreshCw className="h-4 w-4" />}
                        Sync Deals
                    </Button>
                </div>
            </div>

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
    );
}
