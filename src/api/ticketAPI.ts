import { httpMethods } from "../constants/apiRequest";
import { getTicketAPIUrl, buildQueryParams } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";

import type { TicketRequest } from "@/types";

export const createTicket = async (ticket: TicketRequest) => {
    const reqObj = {
        url: `${getTicketAPIUrl()}/`,
        body: JSON.stringify({ ticket }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const getTicketsRaisedBy = async (raisedById: string, tableParams?: any) => {
    const reqObj = {
        url: `${getTicketAPIUrl()}/raised-by`,
        body: JSON.stringify({ raisedById, ...tableParams }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const getAllTickets = async (tableParams?: any) => {
    const queryStr = buildQueryParams(tableParams);
    const reqObj = {
        url: `${getTicketAPIUrl()}/?${queryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const getFilteredTickets = async (filters: {
    category?: string;
    ticketStatus?: string;
    raisedById?: string;
}, tableParams?: any) => {
    const params = new URLSearchParams();
    if (filters.category) params.append("category", filters.category);
    if (filters.ticketStatus) params.append("ticketStatus", filters.ticketStatus);
    if (filters.raisedById) params.append("raisedById", filters.raisedById);

    const filterQueryStr = params.toString();
    const tableQueryStr = buildQueryParams(tableParams);
    const finalQueryStr = [filterQueryStr, tableQueryStr].filter(Boolean).join("&");

    const reqObj = {
        url: `${getTicketAPIUrl()}/filtered?${finalQueryStr}`,
        method: httpMethods.GET,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const updateTicketStatus = async (ticketId: string, ticketStatus: string) => {
    const reqObj = {
        url: `${getTicketAPIUrl()}/`,
        body: JSON.stringify({ ticketId, ticketStatus }),
        method: httpMethods.PUT,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
