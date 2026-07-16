import { requestApi } from "./apiRequestClient";
import { getAPIUrl } from "../utils/apiUtils";
import { httpMethods } from "../constants/apiRequest";

export const fetchNotificationTriggers = async () => {
    return await requestApi({
        url: `${getAPIUrl()}/notifications/triggers`,
        method: httpMethods.GET,
    });
};

export const createNotificationTrigger = async (data: any) => {
    return await requestApi({
        url: `${getAPIUrl()}/notifications/triggers`,
        method: httpMethods.POST,
        body: data,
    });
};

export const updateNotificationTrigger = async (id: string, data: any) => {
    return await requestApi({
        url: `${getAPIUrl()}/notifications/triggers/${id}`,
        method: httpMethods.PUT,
        body: data,
    });
};

export const deleteNotificationTrigger = async (id: string) => {
    return await requestApi({
        url: `${getAPIUrl()}/notifications/triggers/${id}`,
        method: httpMethods.DELETE,
    });
};
