import { useMutation } from "@tanstack/react-query";
import * as userAPI from "../../api/userAPI";
import { useEffect } from "react";

export const useAuthMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const authMutation = useMutation({
    mutationFn: (data: { token: string; email?: string }) => userAPI.authUser(data),
    retry: false,
  });
  useEffect(() => {
    if (authMutation.isSuccess && !authMutation.isError && !authMutation.isPending) {
      console.log("authMutation.data", authMutation.data);
      onSuccess(authMutation.data);
    }
  }, [authMutation.isSuccess, authMutation.isError, authMutation.isPending, authMutation.data]);

  return { authMutation };
};

export const useLogoutMutation = ({ onSuccess }: { onSuccess: () => void }) => {
  const logoutMutation = useMutation({
    mutationFn: userAPI.logoutUser,
  });

  useEffect(() => {
    if (logoutMutation.isSuccess && !logoutMutation.isError) {
      onSuccess();
    }
  }, [logoutMutation.isSuccess, logoutMutation.isError, onSuccess]);

  return { logoutMutation };
};

export const useValidateMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const validateMutation = useMutation({
    mutationFn: (data: { email: string }) => userAPI.validateUser(data),
    retry: false,
  });
  useEffect(() => {
    if (
      validateMutation.isSuccess &&
      !validateMutation.isError &&
      !validateMutation?.isPending
    ) {
      console.log("validateMutation.data", validateMutation.data);
      onSuccess(validateMutation?.data?.data);
    }
  }, [
    validateMutation.isSuccess,
    validateMutation.isError,
    validateMutation.isPending,
    validateMutation.data,
  ]);

  return { validateMutation };
};

export const useSetTeamGrantAccessMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const setTeamGrantAccessMutation = useMutation({
    mutationFn: (data: { userId: string; canGrantTeamClientAccess: boolean }) => userAPI.setTeamGrantAccess(data),
  });
  useEffect(() => {
    if (setTeamGrantAccessMutation.isSuccess) onSuccess(setTeamGrantAccessMutation.data);
  }, [setTeamGrantAccessMutation.isSuccess]);
  return { setTeamGrantAccessMutation };
};

export const useSetReferAnyClientAccessMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const setReferAnyClientAccessMutation = useMutation({
    mutationFn: (data: { userId: string; canReferAnyClient: boolean }) => userAPI.setReferAnyClientAccess(data),
  });
  useEffect(() => {
    if (setReferAnyClientAccessMutation.isSuccess) onSuccess(setReferAnyClientAccessMutation.data);
  }, [setReferAnyClientAccessMutation.isSuccess]);
  return { setReferAnyClientAccessMutation };
};

export const useManageAdminRightsMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const manageAdminRightsMutation = useMutation({
    mutationFn: (data: { userId: string; newRole?: string; isDepartmentHead?: boolean }) => userAPI.manageAdminRights(data),
  });
  useEffect(() => {
    if (manageAdminRightsMutation.isSuccess) onSuccess(manageAdminRightsMutation.data);
  }, [manageAdminRightsMutation.isSuccess]);
  return { manageAdminRightsMutation };
};

export const useTransferUserMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const transferUserMutation = useMutation({
    mutationFn: (data: { userId: string; departmentId: string }) => userAPI.transferUser(data),
  });
  useEffect(() => {
    if (transferUserMutation.isSuccess) onSuccess(transferUserMutation.data);
  }, [transferUserMutation.isSuccess]);
  return { transferUserMutation };
};

export const useSetUserStatusMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const setUserStatusMutation = useMutation({
    mutationFn: (data: { userId: string; status: string }) => userAPI.setUserAccountStatus(data),
  });
  useEffect(() => {
    if (setUserStatusMutation.isSuccess) onSuccess(setUserStatusMutation.data);
  }, [setUserStatusMutation.isSuccess]);
  return { setUserStatusMutation };
};

export const useCreateUserMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const createUserMutation = useMutation({
    mutationFn: (data: any) => userAPI.createUser(data),
  });
  useEffect(() => {
    if (createUserMutation.isSuccess) onSuccess(createUserMutation.data);
  }, [createUserMutation.isSuccess]);
  return { createUserMutation };
};

export const useUpdateUserMutation = ({ onSuccess }: { onSuccess: (data: any) => void }) => {
  const updateUserMutation = useMutation({
    mutationFn: (data: any) => userAPI.updateUser(data),
  });
  useEffect(() => {
    if (updateUserMutation.isSuccess) onSuccess(updateUserMutation.data);
  }, [updateUserMutation.isSuccess]);
  return { updateUserMutation };
};
