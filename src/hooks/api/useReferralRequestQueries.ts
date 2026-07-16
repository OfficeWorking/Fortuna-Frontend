import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    raiseReferralRequest,
    getDHReferralRequests,
    getPendingRequestCount,
    updateReferralRequestStatus,
    getApprovedReferralClients,
    getMyReferralRequests,
    type RaiseReferralRequestPayload,
} from "@/api/referralRequestAPI";
import type { TableStateParams } from "@/hooks/useTableState";
import { toast } from "sonner";

// DH review queue.
export const useGetDHReferralRequestsQuery = (
    tableParams?: Partial<TableStateParams>,
    options?: { enabled?: boolean }
) => {
    return useQuery({
        queryKey: ["referral-requests", "dh", tableParams],
        queryFn: () => getDHReferralRequests(tableParams),
        placeholderData: (previousData) => previousData,
        ...options,
    });
};

// DH pending count for the button badge.
export const useGetPendingRequestCountQuery = (options?: { enabled?: boolean }) => {
    return useQuery({
        queryKey: ["referral-requests", "pending-count"],
        queryFn: () => getPendingRequestCount(),
        ...options,
    });
};

// Staff: my own raised requests + their statuses (My Requests view).
export const useGetMyReferralRequestsQuery = (
    tableParams?: Partial<TableStateParams>,
    options?: { enabled?: boolean }
) => {
    return useQuery({
        queryKey: ["referral-requests", "mine", tableParams],
        queryFn: () => getMyReferralRequests(tableParams),
        placeholderData: (previousData) => previousData,
        ...options,
    });
};

// Staff: clients approved for referral.
export const useGetApprovedReferralClientsQuery = (options?: { enabled?: boolean }) => {
    return useQuery({
        queryKey: ["referral-requests", "approved-clients"],
        queryFn: () => getApprovedReferralClients(),
        ...options,
    });
};

// Staff: raise a request.
export const useRaiseReferralRequestMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: RaiseReferralRequestPayload) => raiseReferralRequest(payload),
        onSuccess: () => {
            toast.success("Request raised. Your department head will review it.");
            queryClient.invalidateQueries({ queryKey: ["referral-requests"] });
        },
        onError: (error: any) => {
            toast.error(error?.message || "Failed to raise request");
        },
    });
};

// DH: approve / reject.
export const useUpdateReferralRequestStatusMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status, reviewNote }: { id: string; status: "APPROVED" | "REJECTED"; reviewNote?: string }) =>
            updateReferralRequestStatus(id, { status, reviewNote }),
        onSuccess: (_data, variables) => {
            toast.success(variables.status === "APPROVED" ? "Request approved" : "Request rejected");
            queryClient.invalidateQueries({ queryKey: ["referral-requests"] });
        },
        onError: (error: any) => {
            toast.error(error?.message || "Failed to update request");
        },
    });
};
