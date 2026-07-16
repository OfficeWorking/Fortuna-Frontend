import { useMutation } from "@tanstack/react-query";
import { getStaffActivityLogs } from "@/api/activityLogAPI";

export const useGetStaffActivityLogsMutation = () => {
    return useMutation({
        mutationFn: getStaffActivityLogs,
    });
};
