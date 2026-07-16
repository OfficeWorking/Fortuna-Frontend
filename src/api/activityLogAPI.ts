import { requestApi } from "@/api/apiRequestClient";
import { httpMethods } from "@/constants/apiRequest";
import { getAPIUrl, buildQueryParams } from "@/utils/apiUtils";

import type { ActivityLog } from "@/types";

export const getAllActivityLogs = async (tableParams?: any): Promise<{ items: ActivityLog[], pagination: any }> => {
    const queryStr = buildQueryParams(tableParams);
    const res = await requestApi({
        url: `${getAPIUrl()}/activity-logs?${queryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    });
    const result = await res.json();
    return { items: result.data.logs, pagination: result.data.pagination };
};

export const getStaffActivityLogs = async (params: { staffId: string, tableParams?: any }): Promise<{ items: ActivityLog[], pagination: any }> => {
    const res = await requestApi({
        url: `${getAPIUrl()}/activity-logs/staff`,
        method: httpMethods.POST,
        body: { staffId: params.staffId, ...params.tableParams },
        tokenRequired: true,
    });
    const result = await res.json();
    return { items: result.data.logs, pagination: result.data.pagination };
};
