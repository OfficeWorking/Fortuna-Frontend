import { httpMethods } from "../constants/apiRequest";
import { getAPIUrl, buildQueryParams } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";

const base = () => `${getAPIUrl()}/referral-requests`;

export type RaiseReferralRequestPayload = {
    clientId?: string | null;
    clientName?: string | null;
    clientEmail?: string | null;
    clientPhone?: string | null;
    clientCompany?: string | null;
    service?: string | null;
    departmentName?: string | null;
};

// Staff: raise a request to refer a client they can see but do not own.
export const raiseReferralRequest = async (payload: RaiseReferralRequestPayload) => {
    const reqObj = {
        url: `${base()}/`,
        method: httpMethods.POST,
        body: JSON.stringify(payload),
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// DH: paginated review queue of requests routed to the logged-in department head.
export const getDHReferralRequests = async (tableParams?: any) => {
    const queryStr = buildQueryParams(tableParams);
    const reqObj = {
        url: `${base()}/?${queryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// DH: count of pending requests (button badge).
export const getPendingRequestCount = async () => {
    const reqObj = {
        url: `${base()}/pending-count`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// DH: approve or reject a request.
export const updateReferralRequestStatus = async (
    id: string,
    data: { status: "APPROVED" | "REJECTED"; reviewNote?: string }
) => {
    const reqObj = {
        url: `${base()}/${id}/status`,
        method: httpMethods.PUT,
        body: JSON.stringify(data),
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// Staff: my own raised requests + their statuses (My Requests view).
export const getMyReferralRequests = async (tableParams?: any) => {
    const queryStr = buildQueryParams(tableParams);
    const reqObj = {
        url: `${base()}/mine?${queryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// Staff: clients they've been approved to refer (merged into "Add New Refer").
export const getApprovedReferralClients = async () => {
    const reqObj = {
        url: `${base()}/approved-clients`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
