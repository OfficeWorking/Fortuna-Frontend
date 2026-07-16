import { httpMethods } from "../constants/apiRequest";
import { getClientAPIUrl } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";

import type { ClientDeal } from "@/types";

export const getAllClients = async (search?: string): Promise<{ data: { clients: ClientDeal[] } }> => {
    const url = search ? `${getClientAPIUrl()}/all?search=${encodeURIComponent(search)}` : `${getClientAPIUrl()}/all`;
    const reqObj = {
        url,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
