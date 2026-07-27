import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { httpMethods } from "@/constants/apiRequest";
import { getClientAPIUrl, buildQueryParams } from "@/utils/apiUtils";
import { requestApi } from "@/api/apiRequestClient";
import { queryClient } from "@/lib/queryClient";
import { getAllClients } from "@/api/clientsAPI";
import type { TableStateParams } from "@/hooks/useTableState";
import { toast } from "sonner";

export const fetchClientByExactEmailQuery = async (email: string) => {
    return queryClient.fetchQuery({
        queryKey: ["client-exact-email", email],
        queryFn: () => getAllClients(email),
    });
};

// Fetch Hubspot Deals
export const useGetAllHubspotDealsQuery = (tableParams?: Partial<TableStateParams>) => {
    return useQuery({
        queryKey: ["hubspot-deals", tableParams],
        queryFn: async () => {
            const queryStr = buildQueryParams(tableParams);

            const reqObj = {
                url: `${getClientAPIUrl()}/deals?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data;
        },
        placeholderData: (previousData) => previousData,
    });
};

// Fetch All Clients (DB)
export const useGetAllClientsQuery = (tableParams?: Partial<TableStateParams>) => {
    return useQuery({
        queryKey: ["all-clients", tableParams],
        queryFn: async () => {
            const queryStr = buildQueryParams(tableParams);

            const reqObj = {
                url: `${getClientAPIUrl()}/all?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data;
        },
        placeholderData: (previousData) => previousData,
    });
};

// Whether the logged-in user may search the full client list when raising a referral.
// The AddReferral picker uses this to decide which client source to fetch.
export const useCanReferAnyClientQuery = (options?: { enabled?: boolean }) => {
    return useQuery({
        queryKey: ["can-refer-any-client"],
        queryFn: async () => {
            const reqObj = {
                url: `${getClientAPIUrl()}/can-refer-any-client`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data as { allowed: boolean; canGrantTeamClientAccess: boolean };
        },
        ...options,
    });
};

// Full client list for the Add New Referral picker. Server-gated by the same
// capability — only fetch it when `enabled` (i.e. the user is allowed), so a
// non-permitted user never fires a request that would 403.
export const useGetAllClientsForReferralQuery = (
    tableParams?: Partial<TableStateParams>,
    options?: { enabled?: boolean }
) => {
    return useQuery({
        queryKey: ["all-clients-for-referral", tableParams],
        queryFn: async () => {
            const queryStr = buildQueryParams(tableParams);
            const reqObj = {
                url: `${getClientAPIUrl()}/all-for-referral?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data;
        },
        placeholderData: (previousData) => previousData,
        ...options,
    });
};

// Fetch All Client Deals (Hubspot Clients)
export const useGetAllClientDealsQuery = (
    tableParams?: Partial<TableStateParams>,
    options?: { enabled?: boolean }
) => {
    return useQuery({
        queryKey: ["all-client-deals", tableParams],
        queryFn: async () => {
            const queryStr = buildQueryParams(tableParams);

            const reqObj = {
                url: `${getClientAPIUrl()}/client-deals?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data;
        },
        placeholderData: (previousData) => previousData,
        ...options,
    });
};

// Fetch Clients by Department/Service
export const useGetClientsByDepartmentServicesQuery = (tableParams?: Partial<TableStateParams>) => {
    return useQuery({
        queryKey: ["clients-by-department", tableParams],
        queryFn: async () => {
            const queryStr = buildQueryParams(tableParams);
            const reqObj = {
                url: `${getClientAPIUrl()}/by-department?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data || { clients: [], pagination: null };
        },
    });
};

// Fetch Clients owned by the caller's department head(s) — "DH Clients" tab
export const useGetClientsByDepartmentHeadOwnersQuery = (tableParams?: Partial<TableStateParams>) => {
    return useQuery({
        queryKey: ["clients-by-department-head", tableParams],
        queryFn: async () => {
            const queryStr = buildQueryParams(tableParams);
            const reqObj = {
                url: `${getClientAPIUrl()}/by-department-head?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data || { clients: [], pagination: null };
        },
        placeholderData: (previousData) => previousData,
    });
};

// Fetch Clients by Owner Email
export const useGetClientsByOwnerEmailQuery = (ownerEmail: string | undefined, tableParams?: Partial<TableStateParams>) => {
    return useQuery({
        queryKey: ["clients-by-owner", ownerEmail, tableParams],
        queryFn: async () => {
            if (!ownerEmail) return [];
            const reqObj = {
                url: `${getClientAPIUrl()}/get-by-owner`,
                method: httpMethods.POST,
                tokenRequired: true,
                body: { ownerEmail, ...tableParams }
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data;
        },
        placeholderData: (previousData) => previousData,
        enabled: !!ownerEmail,
    });
};

// Fetch My Hubspot Deals
export const useGetMyHubspotDealsQuery = (tableParams?: Partial<TableStateParams>) => {
    return useQuery({
        queryKey: ["my-hubspot-deals", tableParams],
        queryFn: async () => {
            const queryStr = buildQueryParams(tableParams);
            const reqObj = {
                url: `${getClientAPIUrl()}/my-hubspot-deals?${queryStr}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const json = await res.json();
            return json.data;
        },
        placeholderData: (previousData) => previousData,
    });
};

export const useSyncHubspotContactsMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        onMutate: () => {
            toast("Sync has started, we will notify you when it's completed.");
        },
        mutationFn: async () => {
            const reqObj = {
                url: `${getClientAPIUrl()}/sync-contacts`,
                method: httpMethods.POST,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            return await res.json();
        },
        onSuccess: (data) => {
            toast.success(data.message || "Sync successful");
            queryClient.invalidateQueries({ queryKey: ["all-clients"] });
            queryClient.invalidateQueries({ queryKey: ["hubspot-deals"] });
        },
        onError: (error) => {
            toast.error("Failed to sync contacts");
            console.error(error);
        },
    });
};

export const useSyncHubspotOwnersMutation = () => {
    return useMutation({
        onMutate: () => {
            toast("Sync has started, we will notify you when it's completed.");
        },
        mutationFn: async () => {
            const reqObj = {
                url: `${getClientAPIUrl()}/sync-owners`,
                method: httpMethods.POST,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            return await res.json();
        },
        onSuccess: (data) => {
            toast.success(data.message || "Owners sync successful");
        },
        onError: (error) => {
            toast.error("Failed to sync owners");
            console.error(error);
        },
    });
};

export const useSyncHubspotDealsMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const reqObj = {
                url: `${getClientAPIUrl()}/sync-deals`,
                method: httpMethods.POST,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            return await res.json();
        },
        onSuccess: (data) => {
            toast.success(data.message || "Deals sync successful");
            queryClient.invalidateQueries({ queryKey: ["hubspot-deals"] });
        },
        onError: (error) => {
            toast.error("Failed to sync deals");
            console.error(error);
        },
    });
};
