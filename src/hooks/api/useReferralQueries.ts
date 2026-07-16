import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllReferrals, getReferralsByEmail, getReferralsByClientEmail, createReferrals, updateReferralStatus } from "@/api/referralAPI";
import type { TableStateParams } from "@/hooks/useTableState";

export const useGetAllReferralsQuery = (tableParams?: TableStateParams, options?: { enabled?: boolean }) => {
    return useQuery({
        queryKey: ["referrals", tableParams],
        queryFn: () => getAllReferrals(tableParams),
        ...options
    });
};

export const useGetMyReferralsQuery = (type: string = "owned", tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["referrals", "my", type, tableParams],
        queryFn: () => getReferralsByEmail(type, tableParams),
    });
};

export const useGetClientReferralsQuery = (email: string) => {
    return useQuery({
        queryKey: ["referrals", "client", email],
        queryFn: () => getReferralsByClientEmail(email),
        enabled: !!email,
    });
};

export const useCreateReferrals = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (referrals: any[]) => createReferrals(referrals),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["referrals"] });
        }
    });
};

export const useUpdateReferralStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { referralId: string; status?: string; notes?: string; assigneeId?: string | null }) => updateReferralStatus(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["referrals"] });
        }
    });
};
