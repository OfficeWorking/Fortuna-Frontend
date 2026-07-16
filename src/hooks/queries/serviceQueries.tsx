import { useQuery } from "@tanstack/react-query";
import * as serviceAPI from "../../api/serviceAPI";
import type { TableStateParams } from "../useTableState";

export const useGetServicesByDepartmentIdQuery = (id: string, tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["services", id, tableParams],
        queryFn: () => serviceAPI.getServicesByDepartmentId(id, tableParams),
        enabled: !!id,
    });
};

export const useGetAllServicesQuery = (tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["services", tableParams],
        queryFn: () => serviceAPI.getAllServices(tableParams),
    });
};
