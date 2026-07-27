import type { UserRole } from "@/constants/authConstants";

export interface Referral {
    id: string;
    referrarName: string;
    referrarEmail: string;
    referrarPhone: string;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    departmentName: string;
    serviceName: string;
    createdByName?: string;
    createdByEmail?: string;
    createdAt: string;
    status: string;
    assignedToId?: string | null;
}

export interface Client {
    clientName: string;
    contactName: string;
    firstOwnerName: string;
    secondOwnerName: string;
    email: string;
    date: string;
    phone: string;
    service: string;
    status: string;
    notes: string;
}

export interface ClientDeal {
    id: string;
    clientId?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    dealStatus?: string;
    contactOwnerEmail?: string;
    contactOwnerName?: string;
    ownerHubspotId?: string;
    secondContactOwnerEmail?: string;
    secondContactOwnerName?: string;
    secondOwnerHubspotId?: string;
    hubspotId?: string;
    companyName?: string;
    createdAt?: string;
}

export interface HubspotDeal {
    dealName: string;
    pipeline: string;
    dealStage: string;
    amount: string;
    services: string;
    hubspotCreatedAt?: string;
    hubspotOwnerId?: string;
    hubspotOwnerName?: string;
}

export interface StaffMember {
    id: string;
    fullName: string;
    email: string;
    departments?: { departmentId: string; departmentName: string }[];
    services?: { serviceId: string; serviceName: string }[];
    role: "STAFF" | "ADMIN" | "SUPER_ADMIN" | "IT_ADMIN";
    isDepartmentHead?: boolean;
    /** "Can view all clients": All Clients tab + full referral search. */
    canReferAnyClient?: boolean;
    /** DH-only: may this head grant client access to their team members. */
    canGrantTeamClientAccess?: boolean;
    userStatus?: string;
}

export interface Department {
    id: string;
    departmentName: string;
    servicesCount: number;
    createdAt: string;
}

export interface Service {
    id: string;
    serviceName: string;
    departmentName: string;
    createdAt: string;
}

export interface TicketRequest {
    ticketCategory: string; // Used for role (Admin, Super Admin, IT)
    subject: string;
    ticketContent: string;
    onBehalfOfName?: string | null;
    onBehalfOfEmail?: string | null;
    ticketDocumentUrls: string[];
}

export interface Ticket {
    id: string;
    ticketStatus: string;
    createdAt: string;
    raisedById: string;
    ticketCategory: string;
    subject: string;
    ticketContent: string;
    onBehalfOfName: string | null;
    onBehalfOfEmail: string | null;
    ticketDocumentUrls: string[];
    pickedUpById: string | null;
    pickedUpByEmail: string | null;
    pickedUpByName: string | null;
    updatedAt: string;
    createdById: string | null;
    createdByEmail: string | null;
    createdByName: string | null;
    updatedById: string | null;
    updatedByEmail: string | null;
    updatedByName: string | null;
}

export interface AppNotification {
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: number;
    actionUrl?: string;
}

export interface ActivityLog {
    id: string;
    activityContent: string;
    activityType: string;
    actionType: string;
    entityId: string;
    entityType: string;
    metadata: string | null;
    createdById: string;
    createdByEmail: string;
    createdByName: string;
    createdAt: string;
    [key: string]: any;
}

export interface UploadPayload {
    userId: string;
    fileName: string;
    fileType: string;
    folderName?: string;
    uploadAction?: string;
}

export interface DocumentMetadata {
    documentName: string;
    documentUrl: string;
    documentType: string;
    documentSize: string;
    uploadedById: string;
    uploadedByName: string;
}

export interface CurrentUser {
    fullName: string;
    userRole: UserRole;
    isDepartmentHead?: boolean;
    userStatus: string;
    phone: string;
    email: string;
    designation: string;
    userId: string;
    profilePicUrl?: string;
}

export interface ActivityLogModalProps {
    staffId: string;
}
