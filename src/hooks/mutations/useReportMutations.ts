import { useMutation, useQueryClient } from "@tanstack/react-query";
import { generateReportAPI, deleteReportAPI, toggleReportVisibilityAPI, updateReportConfigAPI } from "@/api/reportAPI";
import { REPORT_QUERY_KEYS } from "../queries/useReportQueries";
import { toast } from "sonner";

export const useGenerateReportMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generateReportAPI,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORT_QUERY_KEYS.MY_REPORTS });
      toast.success("Report generated successfully!");
    },
  });
};

export const useDeleteReportMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteReportAPI,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORT_QUERY_KEYS.ALL_REPORTS });
      queryClient.invalidateQueries({ queryKey: REPORT_QUERY_KEYS.MY_REPORTS });
      toast.success("Report deleted successfully");
    },
  });
};

export const useToggleReportVisibilityMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { id: string, staffVisible: boolean }) => toggleReportVisibilityAPI(params.id, params.staffVisible),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORT_QUERY_KEYS.ALL_REPORTS });
      toast.success("Report visibility updated");
    },
  });
};

export const useUpdateReportConfigMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateReportConfigAPI,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REPORT_QUERY_KEYS.REPORT_CONFIGS });
      toast.success("Report configuration updated");
    },
  });
};
