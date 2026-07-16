import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserRole } from "@/constants/authConstants";

export type ViewMode = UserRole | "DEPARTMENT_HEAD";

import type { CurrentUser } from "@/types";

interface AuthState {
    userRole: UserRole | null;
    viewMode: ViewMode | null;
    currentUser: CurrentUser | null;
    setRole: (role: UserRole | null) => void;
    setViewMode: (mode: ViewMode | null) => void;
    setCurrentUser: (user: CurrentUser | null) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            userRole: null,
            viewMode: null,
            currentUser: null,
            setRole: (role) => set({ userRole: role }),
            setViewMode: (mode) => set({ viewMode: mode }),
            setCurrentUser: (user) => set({ currentUser: user }),
        }),
        {
            name: "fortuna-auth",
        }
    )
);

export const setRole = (role: UserRole | null) => useAuthStore.getState().setRole(role);
export const setViewMode = (mode: ViewMode | null) => useAuthStore.getState().setViewMode(mode);
export const setCurrentUser = (user: CurrentUser | null) => useAuthStore.getState().setCurrentUser(user);
