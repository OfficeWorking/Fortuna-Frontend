export const roles = {
    STAFF: "STAFF",
    DEPARTMENT_HEAD: "DEPARTMENT_HEAD",
    ADMIN: "ADMIN",
    SUPER_ADMIN: "SUPER_ADMIN",
    IT_ADMIN: "IT_ADMIN",
} as const;

export const RoleAccessLevel = {
    [roles.IT_ADMIN]: 5,
    [roles.SUPER_ADMIN]: 4,
    [roles.ADMIN]: 3,
    [roles.DEPARTMENT_HEAD]: 2,
    [roles.STAFF]: 1,
} as const;

export type UserRole = (typeof roles)[keyof typeof roles];
