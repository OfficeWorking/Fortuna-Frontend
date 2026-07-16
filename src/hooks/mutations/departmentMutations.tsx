import { useMutation } from "@tanstack/react-query";
import * as departmentAPI from "../../api/departmentAPI";
import { useEffect } from "react";

export const useCreateDepartmentMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
    const createDepartmentMutation = useMutation({
        mutationFn: (data: any) => departmentAPI.createDepartment(data),
    });
    useEffect(() => {
        if (createDepartmentMutation.isSuccess) onSuccess(createDepartmentMutation.data);
    }, [createDepartmentMutation.isSuccess]);

    return { createDepartmentMutation };
};

export const useUpdateDepartmentMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
    const updateDepartmentMutation = useMutation({
        mutationFn: (data: any) => departmentAPI.updateDepartment(data),
    });
    useEffect(() => {
        if (updateDepartmentMutation.isSuccess) onSuccess(updateDepartmentMutation.data);
    }, [updateDepartmentMutation.isSuccess]);

    return { updateDepartmentMutation };
};
