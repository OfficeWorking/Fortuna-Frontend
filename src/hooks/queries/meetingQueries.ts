import { useQuery } from "@tanstack/react-query";
import { getMyMeetingReports, getAllMeetingReports, getMeetingReportsByClientEmail } from "../../api/meetingAPI";
import type { TableStateParams } from "../useTableState";

export const useGetAllMeetingReportsQuery = (tableParams?: TableStateParams, options?: { enabled?: boolean }) => {
    return useQuery({
        queryKey: ["all-meeting-reports", tableParams],
        queryFn: () => getAllMeetingReports(tableParams),
        staleTime: 5 * 60 * 1000,
        ...options
    });
};

export const useGetMyMeetingReportsQuery = (tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["my-meeting-reports", tableParams],
        queryFn: () => getMyMeetingReports(tableParams),
        staleTime: 5 * 60 * 1000,
    });
};

export const useGetClientMeetingReportsQuery = (email: string) => {
    return useQuery({
        queryKey: ["client-meeting-reports", email],
        queryFn: () => getMeetingReportsByClientEmail(email),
        enabled: !!email,
    });
};
