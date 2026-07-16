import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { httpMethods } from "@/constants/apiRequest";
import { getAPIUrl } from "@/utils/apiUtils";
import { requestApi } from "@/api/apiRequestClient";
import { useAuthStore } from "@/stores/auth";

// Types
export interface PendingFormsSummary {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    currentDate: string;
    totalRegisteredMeetings: number;
    totalFilledForms: number;
    totalUnfilledForms: number;
    departmentHeadName: string | null;
    departmentsNames: string[];
    servicesNames: string[];
    updatedAt: string;
}

// Queries
export const useGetPendingFormsSummaryQuery = () => {
    const { viewMode } = useAuthStore();
    
    return useQuery({
        queryKey: ["pendingFormsSummary", viewMode],
        queryFn: async () => {
            const reqObj = {
                url: `${getAPIUrl()}/pending-forms-summary${viewMode ? `?viewMode=${viewMode}` : ''}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            const data = await res.json();
            return data.data.summaries as PendingFormsSummary[];
        },
    });
};

// Mutations
export const useTriggerPendingFormsSyncMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            const reqObj = {
                url: `${getAPIUrl()}/pending-forms-summary/sync`,
                method: httpMethods.POST,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            return await res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["pendingFormsSummary"] });
        },
    });
};

// Assuming the config interval update goes in configQueries, but we can put it here for simplicity
export const useUpdateSyncIntervalMutation = () => {
    return useMutation({
        mutationFn: async (intervalHours: number) => {
            const reqObj = {
                url: `${getAPIUrl()}/pending-forms-summary/sync-interval`,
                body: JSON.stringify({ intervalHours }),
                method: httpMethods.PUT,
                tokenRequired: true,
            };
            const res = await requestApi(reqObj);
            return await res.json();
        },
    });
};
