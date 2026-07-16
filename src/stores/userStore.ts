import { create } from "zustand";

interface UserState {
    staffList: any[];
    selectedUser: any | null;
    refetchStaff: boolean;
}

export const useUserStore = create<UserState>(() => ({
    staffList: [],
    selectedUser: null,
    refetchStaff: false,
}));

export const setStaffList = (list: any[]) => useUserStore.setState({ staffList: list });
export const setSelectedUser = (user: any | null) => useUserStore.setState({ selectedUser: user });
export const setRefetchStaff = (val: boolean) => useUserStore.setState({ refetchStaff: val });
