export const ticketStatuses = {
    OPEN: "OPEN",
    IN_PROGRESS: "IN_PROGRESS",
    RESOLVED: "RESOLVED",
    CLOSED: "CLOSED",
} as const;

export type TicketStatus = keyof typeof ticketStatuses;

export const serviceTypes = {
    ADMIN: "Admin",
    SUPER_ADMIN: "Super Admin",
    IT: "IT",
} as const;

export type ServiceType = typeof serviceTypes[keyof typeof serviceTypes];
