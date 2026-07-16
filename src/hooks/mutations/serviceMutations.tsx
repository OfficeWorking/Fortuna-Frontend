import { useMutation } from "@tanstack/react-query";
import * as serviceAPI from "../../api/serviceAPI";
import { useEffect } from "react";

export const useCreateServiceMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
    const createServiceMutation = useMutation({
        mutationFn: (data: any) => serviceAPI.createServiceInDepartment(data),
    });
    useEffect(() => {
        if (createServiceMutation.isSuccess) onSuccess(createServiceMutation.data);
    }, [createServiceMutation.isSuccess]);

    return { createServiceMutation };
};

export const useUpdateServiceMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
    const updateServiceMutation = useMutation({
        mutationFn: (data: any) => serviceAPI.updateServiceById(data),
    });
    useEffect(() => {
        if (updateServiceMutation.isSuccess) onSuccess(updateServiceMutation.data);
    }, [updateServiceMutation.isSuccess]);

    return { updateServiceMutation };
};
