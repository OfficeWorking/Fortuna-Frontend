import { httpMethods } from "../constants/apiRequest";
import { getUserAPIUrl, buildQueryParams } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";

export const authUser = async (data: { token: string; email?: string }) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/auth`,
    body: JSON.stringify(data),
    method: httpMethods.POST,
    tokenRequired: false,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const logoutUser = async () => {
  const reqObj = {
    url: `${getUserAPIUrl()}/logout`,
    method: httpMethods.POST,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const validateUser = async (data: { email: string }) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/validate`,
    body: JSON.stringify(data),
    method: httpMethods.POST,
    tokenRequired: false,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

// Per-staff grant: admin/super-admin lets a staff member search all clients in a referral.
// Admin: grant/revoke a department head's control over their team's client access.
export const setTeamGrantAccess = async (data: { userId: string; canGrantTeamClientAccess: boolean }) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/team-grant-access`,
    body: JSON.stringify(data),
    method: httpMethods.PUT,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const setReferAnyClientAccess = async (data: { userId: string; canReferAnyClient: boolean }) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/refer-any-client-access`,
    body: JSON.stringify(data),
    method: httpMethods.PUT,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const manageAdminRights = async (data: { userId: string; newRole?: string; isDepartmentHead?: boolean }) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/staff-rights`,
    body: JSON.stringify(data),
    method: httpMethods.PUT,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const transferUser = async (data: { userId: string; departmentId: string }) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/transfer`,
    body: JSON.stringify(data),
    method: httpMethods.PUT,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const setUserAccountStatus = async (data: { userId: string; status: string }) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/staff-status`,
    body: JSON.stringify(data),
    method: httpMethods.PUT,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const getUsersByDepartment = async (id: string, tableParams?: any) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/get-by-department`,
    body: JSON.stringify({ depId: id, ...tableParams }),
    method: httpMethods.POST,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const getUsersByService = async (id: string, tableParams?: any) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/get-by-service`,
    body: JSON.stringify({ serviceId: id, ...tableParams }),
    method: httpMethods.POST,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const getAllStaff = async (tableParams?: any) => {
  const queryStr = buildQueryParams(tableParams);
  const url = `${getUserAPIUrl()}/?${queryStr}`;

  const reqObj = {
    url,
    method: httpMethods.GET,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const createUser = async (data: any) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/`,
    body: JSON.stringify(data),
    method: httpMethods.POST,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const getStaffById = async (idOrIds: string | string[]) => {
  const body = Array.isArray(idOrIds) ? { userIds: idOrIds } : { userId: idOrIds };
  const reqObj = {
    url: `${getUserAPIUrl()}/get-by-id`,
    body: JSON.stringify(body),
    method: httpMethods.POST,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const updateUser = async (data: any) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/update-by-id`,
    body: JSON.stringify({ userData: data }),
    method: httpMethods.PUT,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const updateSelfProfile = async (data: { phone?: string; designation?: string; profilePicUrl?: string }) => {
  const reqObj = {
    url: `${getUserAPIUrl()}/profile`,
    body: JSON.stringify(data),
    method: httpMethods.PUT,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};

export const checkEmailExists = async (email: string): Promise<{ data: { exists: boolean } }> => {
  const reqObj = {
    url: `${getUserAPIUrl()}/check-email?email=${encodeURIComponent(email)}`,
    method: httpMethods.GET,
    tokenRequired: true,
  };
  const res = await requestApi(reqObj);
  return await res.json();
};
