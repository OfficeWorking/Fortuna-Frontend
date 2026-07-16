import { getAllStaff, getUsersByService } from "@/api/userAPI";
import { useQuery } from "@tanstack/react-query";
import type { TableStateParams } from "../useTableState";

export const useGetAllStaffQuery = (tableParams?: Partial<TableStateParams>) => {
    return useQuery({
        queryKey: ["users", tableParams],
        queryFn: () => getAllStaff(tableParams),
    });
};

export const useGetUsersByServiceQuery = (serviceId: string, tableParams?: Partial<TableStateParams>) => {
    return useQuery({
        queryKey: ["users", "service", serviceId, tableParams],
        queryFn: () => getUsersByService(serviceId, tableParams),
        enabled: !!serviceId
    });
};
