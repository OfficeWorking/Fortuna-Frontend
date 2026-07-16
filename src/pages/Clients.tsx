import { useState } from "react";
// import { Button } from "@/components/ui/button";
import { Send, Inbox } from "lucide-react";
import { AppTable } from "@/components/shared/AppTable";
import { useGetClientsByOwnerEmailQuery, useGetClientsByDepartmentServicesQuery, useGetClientsByDepartmentHeadOwnersQuery } from "@/hooks/api/useClientQueries";
import { useAuthStore } from "@/stores/auth";
import { getClientAPIUrl, buildQueryParams } from "@/utils/apiUtils";
import { requestApi } from "@/api/apiRequestClient";
import { httpMethods } from "@/constants/apiRequest";
import { useGetConfigQuery } from "@/hooks/queries/configQueries";
import { useTableState } from "@/hooks/useTableState";
import { useGetTableFilterOptionsQuery } from "@/hooks/queries/filterQueries";
import type { Client } from "@/types";
import { clientColumns as columns } from "@/constants/clientConstants";
import { openModal } from "@/stores/modalStore";
import { RaiseRequestModal } from "@/components/features/Referrals/RaiseRequestModal";
import { DHRequestsModal } from "@/components/features/Referrals/DHRequestsModal";
import { useGetPendingRequestCountQuery } from "@/hooks/api/useReferralRequestQueries";


// Mock user role & department for now - In real app, get from AuthContext
// const CURRENT_USER_ROLE = "ADMIN"; // "ADMIN" | "STAFF"
// const CURRENT_USER_ROLE = "STAFF";

export default function Clients() {
    const { currentUser, userRole } = useAuthStore();
    const { data: configData } = useGetConfigQuery("staff_client_visibility_by_service");

    // Referral-request access controls:
    // - A department head (or super/IT admin) reviews requests → "Requests" button.
    // - Regular (non-DH) staff raise requests → "Raise a Request" button.
    const isDeptHead = !!currentUser?.isDepartmentHead || userRole === "SUPER_ADMIN" || userRole === "IT_ADMIN";
    const isRegularStaff = userRole === "STAFF" && !currentUser?.isDepartmentHead;

    const { data: pendingCountData } = useGetPendingRequestCountQuery({ enabled: isDeptHead });
    const pendingCount = pendingCountData?.data?.pending || 0;

    const { state, updateState } = useTableState();

    // Default to 'my_clients'
    const [activeTab, setActiveTab] = useState<"my_clients" | "owner_clients" | "clients_by_service">("my_clients");

    const visibilityEnabled = configData?.data?.value?.enabled === true;

    // Queries
    const { data: myClientsResponse, isLoading: isLoadingMyClients, isFetching: isFetchingMyClients } = useGetClientsByOwnerEmailQuery(currentUser?.email, state);
    const { data: ownerClientsResponse, isLoading: isLoadingOwnerClients, isFetching: isFetchingOwnerClients } = useGetClientsByDepartmentHeadOwnersQuery(state);
    const { data: deptClientsResponse, isLoading: isLoadingDeptClients, isFetching: isFetchingDeptClients } = useGetClientsByDepartmentServicesQuery(state);

    // Determine data to show
    let displayClients: Client[] = [];
    let isLoading = false;
    let isFetching = false;

    let pagination: any = null;

    const { data: filterOptionsRes } = useGetTableFilterOptionsQuery("ClientDeal");
    const filterOptions = filterOptionsRes?.data || {};

    let activeResponse: any = myClientsResponse;
    if (activeTab === "my_clients") {
        activeResponse = myClientsResponse;
        isLoading = isLoadingMyClients;
        isFetching = isFetchingMyClients;
    } else if (activeTab === "owner_clients") {
        activeResponse = ownerClientsResponse;
        isLoading = isLoadingOwnerClients;
        isFetching = isFetchingOwnerClients;
    } else {
        activeResponse = deptClientsResponse;
        isLoading = isLoadingDeptClients;
        isFetching = isFetchingDeptClients;
    }

    pagination = activeResponse?.pagination;
    displayClients = activeResponse?.clients?.map((client: any) => ({
        clientName: client.companyName || "-",
        contactName: client.fullName || "-",
        firstOwnerName: client.contactOwnerName || "-",
        secondOwnerName: client.secondContactOwnerName || "-",
        email: client.email || "-",
        date: client.createdAt ? new Date(client.createdAt).toLocaleDateString() : "-",
        phone: client.phone || "-",
        service: client.service || "-",
        status: client.dealStatus || "-",
        notes: "-"
    })) || [];

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        
        let rawData;
        if (activeTab === "my_clients") {
            const reqObj = {
                url: `${getClientAPIUrl()}/get-by-owner`,
                method: httpMethods.POST,
                tokenRequired: true,
                body: { ownerEmail: currentUser?.email, ...fullParams }
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            rawData = json.data;
        } else if (activeTab === "owner_clients") {
            const queryStr = buildQueryParams(fullParams);
            const reqObj = {
                url: `${getClientAPIUrl()}/by-department-head?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            rawData = json.data || { clients: [] };
        } else {
            const queryStr = buildQueryParams(fullParams);
            const reqObj = {
                url: `${getClientAPIUrl()}/by-department?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            rawData = json.data || { clients: [] };
        }
        
        return rawData?.clients?.map((client: any) => ({
            clientName: client.companyName || "-",
            contactName: client.fullName || "-",
            firstOwnerName: client.contactOwnerName || "-",
            secondOwnerName: client.secondContactOwnerName || "-",
            email: client.email || "-",
            date: client.createdAt ? new Date(client.createdAt).toLocaleDateString() : "-",
            phone: client.phone || "-",
            service: client.service || "-",
            status: client.dealStatus || "-",
            notes: "-"
        })) || [];
    };

    return (
        <div className="flex flex-col flex-1 min-h-0 overflow-y-scroll space-y-2 w-full pt-6 pb-2">
            {/* <div className="flex items-center justify-between px-6 pb-4">
                <h2 className="text-xl lg:text-2xl font-bold text-[#1E293B]">Clients</h2>
            </div> */}

            {/* Tabs - Only show if visibility is enabled */}
            <div className="px-6 mb-2 flex items-center justify-between gap-3 flex-wrap">
                <div className="bg-white border border-gray-100 p-1 rounded-full shadow-sm inline-flex h-11">
                    <button
                        onClick={() => setActiveTab("my_clients")}
                        className={`rounded-full px-6 transition-all text-sm font-medium ${activeTab === "my_clients"
                            ? "bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-white shadow-md"
                            : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        My Clients
                    </button>
                    <button
                        onClick={() => setActiveTab("owner_clients")}
                        className={`rounded-full px-6 transition-all text-sm font-medium ${activeTab === "owner_clients"
                            ? "bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-white shadow-md"
                            : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        DH Clients
                    </button>
                    {visibilityEnabled && (
                        <button
                            onClick={() => setActiveTab("clients_by_service")}
                            className={`rounded-full px-6 transition-all text-sm font-medium ${activeTab === "clients_by_service"
                                ? "bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-white shadow-md"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                                }`}
                        >
                            Department Clients
                        </button>
                    )}
                </div>

                {/* Referral-request actions */}
                <div className="flex items-center gap-2">
                    {isRegularStaff && (
                        <button
                            onClick={() => openModal(<RaiseRequestModal />, "Raise a Request", "", "560px")}
                            className="inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#2B87C2] to-[#73C14F] shadow-md hover:opacity-95 transition-all"
                        >
                            <Send className="w-4 h-4" />
                            Raise a Request
                        </button>
                    )}
                    {isDeptHead && (
                        <button
                            onClick={() => openModal(<DHRequestsModal />, "Referral Requests", "", "640px")}
                            className="relative inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-semibold text-[#2B87C2] bg-white border border-[#2B87C2]/30 shadow-sm hover:bg-[#2B87C2]/5 transition-all"
                        >
                            <Inbox className="w-4 h-4" />
                            Requests
                            {pendingCount > 0 && (
                                <span className="ml-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold text-white bg-red-500">
                                    {pendingCount}
                                </span>
                            )}
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col flex-1 w-full px-6">
                <div className="flex-1 min-h-0 flex flex-col mt-4">
                    <AppTable 
                        isLoading={isLoading}
                        isFetching={isFetching}
                        data={displayClients} 
                        fetchFullData={fetchFullData}
                        columns={columns} 
                        emptyMessage="No clients found." 
                            onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                            sortBy={state.sortBy}
                            sortOrder={state.sortOrder}
                            search={state.search}
                            onSearchChange={(value) => updateState({ search: value })}
                            searchPlaceholder="Search clients..."
                            filterConfigs={[
                                {
                                    key: "service",
                                    placeholder: "Service",
                                    options: (filterOptions?.service || []).map((val: string) => ({ label: val, value: val }))
                                },
                                {
                                    key: "dealStatus",
                                    placeholder: "Status",
                                    options: (filterOptions?.dealStatus || []).map((val: string) => ({ label: val, value: val }))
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
        </div>
    );
}

