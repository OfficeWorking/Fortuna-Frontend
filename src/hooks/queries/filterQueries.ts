import { useQuery } from "@tanstack/react-query";
import { httpMethods } from "../../constants/apiRequest";
import { requestApi } from "../../api/apiRequestClient";
import { getAPIUrl } from "../../utils/apiUtils";

interface FilterOptionsResponse {
    data: Record<string, string[]>;
}

export const useGetTableFilterOptionsQuery = (tableName: string) => {
    return useQuery<FilterOptionsResponse, Error>({
        queryKey: ["filterOptions", tableName],
        queryFn: async () => {
            const req = {
                url: `${getAPIUrl()}/filters/options/${tableName}`,
                method: httpMethods.GET,
                tokenRequired: true,
            }
            const res = await requestApi(req);
            const json = await res.json();
            return json;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};
