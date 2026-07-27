import { httpMethods } from "../constants/apiRequest";
import { getDepartmentAPIUrl, buildQueryParams } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";

export const getAllDepartments = async (tableParams?: any) => {
    if (!tableParams) { tableParams = { limit: 20, page: 1 }; } else if (!tableParams.limit) { tableParams.limit = 20; }
    const queryStr = buildQueryParams(tableParams);
    const reqObj = {
        url: `${getDepartmentAPIUrl()}/?${queryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const getDepartmentById = async (id: string) => {
    const reqObj = {
        url: `${getDepartmentAPIUrl()}/get-by-id`,
        body: JSON.stringify({ id }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const createDepartment = async (data: any) => {
    const reqObj = {
        url: `${getDepartmentAPIUrl()}/`,
        body: JSON.stringify(data),
        method: httpMethods.PUT,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const updateDepartment = async (data: any) => {
    const reqObj = {
        url: `${getDepartmentAPIUrl()}/update-by-id`,
        body: JSON.stringify({ dep: data }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// Department head: list own team members (with each member's client-access state).
export const getMyTeam = async () => {
    const reqObj = {
        url: `${getDepartmentAPIUrl()}/my-team`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// Department head: grant/revoke "view all clients" for one team member.
export const setTeamMemberAccess = async (userId: string, canReferAnyClient: boolean) => {
    const reqObj = {
        url: `${getDepartmentAPIUrl()}/team-member-access`,
        body: JSON.stringify({ userId, canReferAnyClient }),
        method: httpMethods.PUT,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
