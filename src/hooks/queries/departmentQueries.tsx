import { useQuery } from "@tanstack/react-query";
import * as departmentAPI from "../../api/departmentAPI";
import type { TableStateParams } from "../useTableState";

export const useGetAllDepartmentsQuery = (tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["departments", tableParams],
        queryFn: () => departmentAPI.getAllDepartments(tableParams),
    });
};
