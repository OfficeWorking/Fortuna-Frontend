import { useQuery } from "@tanstack/react-query";
import { requestApi } from "@/api/apiRequestClient";
import { httpMethods } from "@/constants/apiRequest";

export const useGetDashboardMetricsQuery = (mode?: string) => {
    return useQuery({
        queryKey: ["dashboardMetrics", mode],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (mode) params.append('mode', mode);
            
            const reqObj = {
                url: `${import.meta.env.VITE_BASE_API_URL || ""}/api/dashboard/metrics?${params.toString()}`,
                method: httpMethods.GET,
                tokenRequired: true,
            };
            
            const res = await requestApi(reqObj);
            if (!res.ok) throw new Error("Failed to fetch dashboard metrics");
            return await res.json();
        },
    });
};
