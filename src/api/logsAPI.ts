import { requestApi } from "./apiRequestClient";
import { getAPIUrl } from "../utils/apiUtils";
import { httpMethods } from "../constants/apiRequest";

export const fetchEmailLogs = async (page: number = 1, limit: number = 50) => {
    try {
        const res = await requestApi({
            url: `${getAPIUrl()}/emails/logs?page=${page}&limit=${limit}`,
            method: httpMethods.GET,
        });
        if (!res.ok) throw new Error("Failed to fetch email logs");
        return await res.json();
    } catch (error) {
        console.error(error);
        throw error;
    }
};

export const fetchNotificationLogs = async (page: number = 1, limit: number = 50) => {
    try {
        const res = await requestApi({
            url: `${getAPIUrl()}/notifications/logs?page=${page}&limit=${limit}`,
            method: httpMethods.GET,
        });
        if (!res.ok) throw new Error("Failed to fetch notification logs");
        return await res.json();
    } catch (error) {
        console.error(error);
        throw error;
    }
};
