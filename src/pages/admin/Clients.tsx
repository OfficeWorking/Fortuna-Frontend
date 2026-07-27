import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Settings, RefreshCw } from "lucide-react";
import { AppTable } from "@/components/shared/AppTable";
import { getClientAPIUrl, buildQueryParams } from "@/utils/apiUtils";
import { requestApi } from "@/api/apiRequestClient";
import { httpMethods } from "@/constants/apiRequest";
import { adminClientDealsColumns, adminAllClientsColumns } from "@/constants/clientConstants";
// import { useAuthStore } from "@/stores/auth";
import { useGetConfigQuery, useSetConfigMutation } from "@/hooks/queries/configQueries";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useGetAllClientsQuery, useGetAllClientDealsQuery, useSyncHubspotContactsMutation, useSyncHubspotOwnersMutation } from "@/hooks/api/useClientQueries";
import { useGetTableFilterOptionsQuery } from "@/hooks/queries/filterQueries";
import { useTableState } from "@/hooks/useTableState";
export default function Clients() {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<"hubspot-deals" | "all-clients">("hubspot-deals");

    // config state
    // const { data: configData, isLoading: isConfigLoading } = useGetConfigQuery("staff_client_visibility_by_service");


    const syncContactsMutation = useSyncHubspotContactsMutation();
    const syncOwnersMutation = useSyncHubspotOwnersMutation();

    // Sync visibility state with fetched config


    // Actually, let's just use the data directly and local state for the modal interaction
    // Or better, let the dialog handle the temporary state.

    return (
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden w-full px-2 space-y-2">
            <div className="flex justify-between items-center">
                <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Clients</h1>
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => syncOwnersMutation.mutate()}
                        disabled={syncOwnersMutation.isPending}
                    >
                        <RefreshCw className={cn("h-4 w-4", syncOwnersMutation.isPending && "animate-spin")} />
                        Sync Owners
                    </Button>
                    <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => syncContactsMutation.mutate()}
                        disabled={syncContactsMutation.isPending}
                    >
                        <RefreshCw className={cn("h-4 w-4", syncContactsMutation.isPending && "animate-spin")} />
                        Sync Contacts
                    </Button>
                    <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => setIsSettingsOpen(true)}
                    >
                        <Settings className="h-4 w-4" />
                        Visibility Settings
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-8 border-b border-gray-100 pb-px mb-6">
                <button
                    onClick={() => setActiveTab("hubspot-deals")}
                    className={cn(
                        "pb-4 text-sm font-bold transition-all relative",
                        activeTab === "hubspot-deals" ? "text-[#2B87C2]" : "text-gray-400 hover:text-gray-600"
                    )}
                >
                    Hubspot Clients
                    {activeTab === "hubspot-deals" && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2B87C2]" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("all-clients")}
                    className={cn(
                        "pb-4 text-sm font-bold transition-all relative",
                        activeTab === "all-clients" ? "text-[#2B87C2]" : "text-gray-400 hover:text-gray-600"
                    )}
                >
                    All Clients
                    {activeTab === "all-clients" && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2B87C2]" />
                    )}
                </button>
            </div>

            {activeTab === "hubspot-deals" ? <HubspotDealsTab /> : <AllClientsTab />}

            <VisibilitySettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
            />
        </div>
    );
}

function HubspotDealsTab() {
    // Default to A–Z by contact name; clicking a column header overrides it.
    const { state, updateState } = useTableState(10, { sortBy: "fullName", sortOrder: "asc" });
    const { data: response, isLoading, isFetching } = useGetAllClientDealsQuery(state);
    const clients = response?.clients || [];
    const pagination = response?.pagination;

    const { data: filterOptionsRes } = useGetTableFilterOptionsQuery("ClientDeal");
    const filterOptions = filterOptionsRes?.data || {};

    const columns = adminClientDealsColumns;

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        const queryStr = buildQueryParams(fullParams);
        const reqObj = {
            url: `${getClientAPIUrl()}/client-deals?${queryStr}`,
            method: httpMethods.GET,
            tokenRequired: true,
        };
        const res = await requestApi(reqObj);
        const json = await res.json();
        return json.data?.clients || [];
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex-1 min-h-0 flex flex-col">
                <AppTable
                    isLoading={isLoading}
                    data={clients}
                    fetchFullData={fetchFullData}
                    columns={columns}
                    emptyMessage="No deals found."
                    onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                    sortBy={state.sortBy}
                    sortOrder={state.sortOrder}
                    search={state.search}
                    isFetching={isFetching}
                    onSearchChange={(value) => updateState({ search: value })}
                    searchPlaceholder="Search clients..."
                    filterConfigs={[
                        {
                            key: "service",
                            placeholder: "Service",
                            options: (filterOptions.service || []).map((val: string) => ({ label: val, value: val }))
                        },
                        {
                            key: "dealStatus",
                            placeholder: "Status",
                            options: (filterOptions.dealStatus || []).map((val: string) => ({ label: val, value: val }))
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
                    tableName="ClientDeal"
                />
            </div>
        </div>
    );
}

function AllClientsTab() {
    // Default to A–Z by full name; clicking a column header overrides it.
    const { state, updateState } = useTableState(10, { sortBy: "fullName", sortOrder: "asc" });
    const { data: response, isLoading, isFetching } = useGetAllClientsQuery(state);
    const clients = response?.clients || [];
    const pagination = response?.pagination;

    const { data: filterOptionsRes } = useGetTableFilterOptionsQuery("ClientDeal");
    const filterOptions = filterOptionsRes?.data || {};

    const columns = adminAllClientsColumns;

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        const queryStr = buildQueryParams(fullParams);
        const reqObj = {
            url: `${getClientAPIUrl()}/all?${queryStr}`,
            method: httpMethods.GET,
            tokenRequired: true,
        };
        const res = await requestApi(reqObj);
        const json = await res.json();
        return json.data?.clients || [];
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex-1 min-h-0 flex flex-col">
                <AppTable
                    isLoading={isLoading}
                    data={clients}
                    fetchFullData={fetchFullData}
                    columns={columns}
                    emptyMessage="No clients found in the system."
                    onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                    sortBy={state.sortBy}
                    sortOrder={state.sortOrder}
                    search={state.search}
                    isFetching={isFetching}
                    onSearchChange={(value) => updateState({ search: value })}
                    searchPlaceholder="Search clients..."
                    filterConfigs={[
                        {
                            key: "service",
                            placeholder: "Service",
                            options: (filterOptions.service || []).map((val: string) => ({ label: val, value: val }))
                        },
                        {
                            key: "dealStatus",
                            placeholder: "Status",
                            options: (filterOptions.dealStatus || []).map((val: string) => ({ label: val, value: val }))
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
                    tableName="Client"
                />
            </div>
        </div>
    );
}

function VisibilitySettingsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { data: configData } = useGetConfigQuery("staff_client_visibility_by_service");
    const setConfigMutation = useSetConfigMutation();
    const [enabled, setEnabled] = useState(false);

    // Sync state when data loads
    // This is a bit simplistic, but suffices for now. 
    // Ideally use useEffect or a form library.

    // We'll update the local state when the modal opens or data changes
    useEffect(() => {
        if (configData?.data?.value?.enabled) {
            setEnabled(configData.data.value.enabled);
        } else {
            setEnabled(false);
        }
    }, [configData, isOpen]);


    const handleSave = async () => {
        try {
            await setConfigMutation.mutateAsync({
                key: "staff_client_visibility_by_service",
                value: { enabled }
            });
            toast.success("Visibility settings updated");
            onClose();
        } catch (error) {
            toast.error("Failed to update settings");
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Visibility Settings</DialogTitle>
                    <DialogDescription>
                        Configure who can see the clients.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-6 flex items-center justify-between space-x-2">
                    <Label htmlFor="visibility-mode" className="flex flex-col space-y-1">
                        <span className="font-medium">Allow staff to see clients by service</span>
                        <span className="font-normal text-sm text-gray-500">Enable this to let staff view clients associated with their services.</span>
                    </Label>
                    <Switch
                        id="visibility-mode"
                        checked={enabled}
                        onCheckedChange={setEnabled}
                    />
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave} disabled={setConfigMutation.isPending}>
                        {setConfigMutation.isPending ? <></> : null}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

import { useEffect } from "react";
