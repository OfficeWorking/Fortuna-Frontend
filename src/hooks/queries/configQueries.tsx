import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as configAPI from "../../api/configAPI";

export const useGetConfigQuery = (key: string) => {
    return useQuery({
        queryKey: ["config", key],
        queryFn: () => configAPI.getConfig(key),
    });
};

export const useSetConfigMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: { key: string; value: any }) => configAPI.setConfig(data.key, data.value),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["config", variables.key] });
        },
    });
};
