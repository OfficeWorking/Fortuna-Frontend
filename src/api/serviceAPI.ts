import { httpMethods } from "../constants/apiRequest";
import { getServiceAPIUrl, buildQueryParams } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";

export const getServicesByDepartmentId = async (id: string, tableParams?: any) => {
    const reqObj = {
        url: `${getServiceAPIUrl()}/get-by-department`,
        body: JSON.stringify({ depId: id, ...tableParams }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const getServiceById = async (id: string) => {
    const reqObj = {
        url: `${getServiceAPIUrl()}/get-by-id`,
        body: JSON.stringify({ serviceId: id }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const updateServiceById = async (data: any) => {
    const reqObj = {
        url: `${getServiceAPIUrl()}/update-by-id`,
        body: JSON.stringify({ service: data }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const getAllServices = async (tableParams?: any) => {
    const queryStr = buildQueryParams(tableParams);
    const reqObj = {
        url: `${getServiceAPIUrl()}/?${queryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const createServiceInDepartment = async (data: any) => {
    const reqObj = {
        url: `${getServiceAPIUrl()}/`,
        body: JSON.stringify(data),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
