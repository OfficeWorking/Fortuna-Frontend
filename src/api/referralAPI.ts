import { httpMethods } from "../constants/apiRequest";
import { getReferralAPIUrl, buildQueryParams } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";

export const createReferrals = async (referrals: any[]) => {
    const reqObj = {
        url: `${getReferralAPIUrl()}/`,
        method: httpMethods.POST,
        body: JSON.stringify({ referrals }),
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
export const getAllReferrals = async (tableParams?: any) => {
    const queryStr = buildQueryParams(tableParams);
    const reqObj = {
        url: `${getReferralAPIUrl()}/?${queryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
export const getReferralsByEmail = async (type: string = "owned", tableParams?: any) => {
    const queryStr = buildQueryParams(tableParams);
    const reqObj = {
        url: `${getReferralAPIUrl()}/email?type=${type}&${queryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const updateReferralStatus = async (data: { referralId: string; status?: string; notes?: string; assigneeId?: string | null }) => {
    const reqObj = {
        url: `${getReferralAPIUrl()}/referral-status`,
        method: httpMethods.PUT,
        body: JSON.stringify(data),
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const getReferralsByClientEmail = async (email: string) => {
    const reqObj = {
        url: `${getReferralAPIUrl()}/client/${email}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
