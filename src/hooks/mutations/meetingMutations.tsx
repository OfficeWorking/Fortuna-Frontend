import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createMeetingReport, updateMeetingReport } from "../../api/meetingAPI";

export const useCreateMeetingReport = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createMeetingReport,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["my-meeting-reports"] });
        },
    });
};

export const useUpdateMeetingReport = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string, payload: any }) => updateMeetingReport(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["my-meeting-reports"] });
        },
    });
};
