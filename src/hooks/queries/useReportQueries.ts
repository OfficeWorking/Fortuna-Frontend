import { useQuery } from "@tanstack/react-query";
import { getAllReportsAPI, getMyReportsAPI, getReportConfigsAPI } from "@/api/reportAPI";

export const REPORT_QUERY_KEYS = {
  ALL_REPORTS: ["ALL_REPORTS"],
  MY_REPORTS: ["MY_REPORTS"],
  REPORT_CONFIGS: ["REPORT_CONFIGS"],
};

export const useGetAllReportsQuery = () => {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.ALL_REPORTS,
    queryFn: getAllReportsAPI,
  });
};

export const useGetMyReportsQuery = () => {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.MY_REPORTS,
    queryFn: getMyReportsAPI,
  });
};

export const useGetReportConfigsQuery = () => {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.REPORT_CONFIGS,
    queryFn: getReportConfigsAPI,
  });
};
