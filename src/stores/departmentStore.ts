import { create } from "zustand";

interface DepartmentState {
    departments: any[];
    selectedDepartment: any | null;
}

export const useDepartmentStore = create<DepartmentState>(() => ({
    departments: [],
    selectedDepartment: null,
}));

export const setDepartments = (departments: any[]) => useDepartmentStore.setState({ departments });
export const setSelectedDepartment = (department: any | null) => useDepartmentStore.setState({ selectedDepartment: department });
