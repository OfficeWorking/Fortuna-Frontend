import { requestApi } from "@/api/apiRequestClient";
import { httpMethods } from "@/constants/apiRequest";
import { getAPIUrl } from "@/utils/apiUtils";

export interface Report {
  id: string;
  reportName: string;
  tableName: string;
  generatedById: string;
  generatedByEmail: string;
  generatedByName: string;
  departmentId: string | null;
  fileUrl: string;
  fileFormat: string;
  staffVisible: boolean;
  adminVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentReportConfig {
  id: string;
  departmentId: string;
  tableName: string;
  isReportingEnabled: boolean;
}

export const generateReportAPI = async (payload: { reportName: string, tableName: string, data: any[], fields: string[], format: string, departmentId?: string }) => {
  const res = await requestApi({
    url: `${getAPIUrl()}/reports/generate`,
    method: httpMethods.POST,
    body: payload,
    tokenRequired: true,
  });
  return await res.json();
};

export const getAllReportsAPI = async (): Promise<Report[]> => {
  const res = await requestApi({
    url: `${getAPIUrl()}/reports`,
    method: httpMethods.GET,
    tokenRequired: true,
  });
  const result = await res.json();
  return result.data;
};

export const getMyReportsAPI = async (): Promise<Report[]> => {
  const res = await requestApi({
    url: `${getAPIUrl()}/reports/my`,
    method: httpMethods.GET,
    tokenRequired: true,
  });
  const result = await res.json();
  return result.data;
};

export const deleteReportAPI = async (id: string) => {
  const res = await requestApi({
    url: `${getAPIUrl()}/reports/${id}`,
    method: httpMethods.DELETE,
    tokenRequired: true,
  });
  return await res.json();
};

export const toggleReportVisibilityAPI = async (id: string, staffVisible: boolean) => {
  const res = await requestApi({
    url: `${getAPIUrl()}/reports/${id}/visibility`,
    method: httpMethods.PATCH,
    body: { staffVisible },
    tokenRequired: true,
  });
  return await res.json();
};

export const getReportConfigsAPI = async (): Promise<DepartmentReportConfig[]> => {
  const res = await requestApi({
    url: `${getAPIUrl()}/reports/config/me`,
    method: httpMethods.GET,
    tokenRequired: true,
  });
  const result = await res.json();
  return result.data;
};

export const updateReportConfigAPI = async (payload: { departmentId: string, tableName: string, isReportingEnabled: boolean }) => {
  const res = await requestApi({
    url: `${getAPIUrl()}/reports/config`,
    method: httpMethods.POST,
    body: payload,
    tokenRequired: true,
  });
  return await res.json();
};
