import { requestApi } from "./apiRequestClient";
import { getAPIUrl } from "../utils/apiUtils";
import { httpMethods } from "../constants/apiRequest";

export const fetchEmailTriggers = async () => {
  return await requestApi({
    url: `${getAPIUrl()}/emails/triggers`,
    method: httpMethods.GET,
  });
};

export const createEmailTrigger = async (data: any) => {
  return await requestApi({
    url: `${getAPIUrl()}/emails/triggers`,
    method: httpMethods.POST,
    body: data,
  });
};

export const updateEmailTrigger = async (id: string, data: any) => {
  return await requestApi({
    url: `${getAPIUrl()}/emails/triggers/${id}`,
    method: httpMethods.PUT,
    body: data,
  });
};

export const deleteEmailTrigger = async (id: string) => {
  return await requestApi({
    url: `${getAPIUrl()}/emails/triggers/${id}`,
    method: httpMethods.DELETE,
  });
};

export const triggerEmailNow = async (data: any) => {
  return await requestApi({
    url: `${getAPIUrl()}/emails/trigger`,
    method: httpMethods.POST,
    body: data,
  });
};
