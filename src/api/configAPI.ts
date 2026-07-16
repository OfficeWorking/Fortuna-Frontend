import { httpMethods } from "../constants/apiRequest";
import { getAPIUrl } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";

export const getConfig = async (key: string) => {
    const reqObj = {
        url: `${getAPIUrl()}/config/${key}`,
        method: httpMethods.GET,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const setConfig = async (key: string, value: any) => {
    const reqObj = {
        url: `${getAPIUrl()}/config`,
        body: JSON.stringify({ key, value }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
