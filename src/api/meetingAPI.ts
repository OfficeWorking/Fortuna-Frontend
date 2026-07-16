import { httpMethods } from "../constants/apiRequest";
import { requestApi } from "./apiRequestClient";
import { buildQueryParams } from "../utils/apiUtils";

// A small utility function to get the base API url natively
// Normally retrieved from utils, but hardcoded here for meeting routes natively
const getMeetingAPIUrl = () => `${import.meta.env.VITE_BASE_API_URL || ""}/api/meetings`;

export const getAllMeetingReports = async (tableParams?: any) => {
  const queryStr = buildQueryParams(tableParams);
  const reqObj = {
    url: `${getMeetingAPIUrl()}/reports/all?${queryStr}`,
    method: httpMethods.GET,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const getMyMeetingReports = async (tableParams?: any) => {
  const queryStr = buildQueryParams(tableParams);
  const reqObj = {
    url: `${getMeetingAPIUrl()}/reports/my-reports?${queryStr}`,
    method: httpMethods.GET,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const createMeetingReport = async (payload: any) => {
  const reqObj = {
    url: `${getMeetingAPIUrl()}/reports`,
    body: JSON.stringify(payload),
    method: httpMethods.POST,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const updateMeetingReport = async (id: string, payload: any) => {
  const reqObj = {
    url: `${getMeetingAPIUrl()}/reports/${id}`,
    body: JSON.stringify(payload),
    method: httpMethods.PUT,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const getMeetingReportsByClientEmail = async (email: string) => {
  const reqObj = {
    url: `${getMeetingAPIUrl()}/reports/client/${email}`,
    method: httpMethods.GET,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};
