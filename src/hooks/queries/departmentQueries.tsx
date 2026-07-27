import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as departmentAPI from "../../api/departmentAPI";
import type { TableStateParams } from "../useTableState";

export const useGetAllDepartmentsQuery = (tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["departments", tableParams],
        queryFn: () => departmentAPI.getAllDepartments(tableParams),
    });
};

// Department head: their team members (with each member's client-access state).
export const useGetMyTeamQuery = (options?: { enabled?: boolean }) => {
    return useQuery({
        queryKey: ["my-team"],
        queryFn: () => departmentAPI.getMyTeam(),
        ...options,
    });
};

// Department head: grant/revoke "view all clients" for one team member.
export const useSetTeamMemberAccessMutation = (opts?: { onSuccess?: (data: any) => void }) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (vars: { userId: string; canReferAnyClient: boolean }) =>
            departmentAPI.setTeamMemberAccess(vars.userId, vars.canReferAnyClient),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["my-team"] });
            opts?.onSuccess?.(data);
        },
    });
};
