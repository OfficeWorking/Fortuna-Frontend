import { Play, Edit2, Copy, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ColumnDef } from "@/components/shared/AppTable";

// Page: admin/EmailTriggers.tsx - Email trigger columns
export const getEmailTriggerColumns = (
    onTriggerNow: (item: any) => void,
    onEdit: (item: any) => void,
    onDuplicate: (item: any) => void,
    onDelete: (id: string) => void
): ColumnDef<any>[] => [
    {
        header: "Section",
        accessorKey: "section",
        sortable: true,
        sortKey: "section",
        cell: (item) => <span className="text-gray-500 font-medium">{item.section}</span>
    },
    {
        header: "Trigger",
        accessorKey: "triggerName",
        sortable: true,
        sortKey: "triggerName",
        cell: (item) => <span className="text-[#1E293B] font-semibold">{item.triggerName}</span>
    },
    {
        header: "Recipient(s)",
        accessorKey: "triggeredTo",
        sortable: true,
        sortKey: "triggeredTo",
        cell: (item) => (
            <span className="text-gray-500">
                {Array.isArray(item.triggeredTo) ? item.triggeredTo.join(", ") : "N/A"}
            </span>
        )
    },
    {
        header: "Type",
        accessorKey: "triggerType",
        sortable: true,
        sortKey: "triggerType",
        cell: (item) => item.triggerType === "time_driven" ? (
            <div className="flex flex-col items-center gap-1">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Scheduled
                </span>
                <span className="text-[10px] text-gray-500 font-medium whitespace-nowrap">
                    {item.frequency !== 'none' ? `${item.frequency} at ${item.timeOfTrigger || '00:00'}` : 'Custom'}
                </span>
            </div>
        ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Event
            </span>
        )
    },
    {
        header: "Status",
        accessorKey: "isActive",
        sortable: true,
        sortKey: "isActive",
        cell: (item) => item.status === 'completed' ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Completed</span>
        ) : item.isActive ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>
        ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Inactive</span>
        )
    },
    {
        header: "Actions",
        cellClassName: "text-right",
        cell: (item) => (
            <div className="flex items-center justify-end gap-2">
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-[#2B87C2] hover:bg-[#2B87C2]/10 rounded-lg"
                    onClick={() => onTriggerNow(item)}
                    title="Trigger Now"
                >
                    <Play className="w-4 h-4" />
                </Button>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-gray-500 hover:text-gray-900 rounded-lg"
                    onClick={() => onEdit(item)}
                    title="Edit"
                >
                    <Edit2 className="w-4 h-4" />
                </Button>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-gray-500 hover:text-[#2B87C2] rounded-lg"
                    onClick={() => onDuplicate(item)}
                    title="Duplicate"
                >
                    <Copy className="w-4 h-4" />
                </Button>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-lg"
                    onClick={() => onDelete(item.id)}
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
        )
    }
];

// Page: admin/EmailTriggers.tsx - Notification columns
export const getNotifTriggerColumns = (
    onEdit: (item: any) => void,
    onDuplicate: (item: any) => void,
    onDelete: (id: string) => void
): ColumnDef<any>[] => [
    {
        header: "Section",
        accessorKey: "section",
        sortable: true,
        sortKey: "section",
        cell: (item) => <span className="text-gray-500 font-medium">{item.section}</span>
    },
    {
        header: "Trigger",
        accessorKey: "triggerName",
        sortable: true,
        sortKey: "triggerName",
        cell: (item) => <span className="text-[#1E293B] font-semibold">{item.triggerName}</span>
    },
    {
        header: "Recipient(s)",
        accessorKey: "triggeredTo",
        sortable: true,
        sortKey: "triggeredTo",
        cell: (item) => (
            <span className="text-gray-500">
                {Array.isArray(item.triggeredTo) ? item.triggeredTo.join(", ") : "N/A"}
            </span>
        )
    },
    {
        header: "Type",
        accessorKey: "triggerType",
        sortable: true,
        sortKey: "triggerType",
        cell: (item) => item.triggerType === "time_driven" ? (
            <div className="flex flex-col items-center gap-1">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Scheduled
                </span>
                <span className="text-[10px] text-gray-500 font-medium whitespace-nowrap">
                    {item.frequency !== 'none' ? `${item.frequency} at ${item.timeOfTrigger || '00:00'}` : 'Custom'}
                </span>
            </div>
        ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Event
            </span>
        )
    },
    {
        header: "Status",
        accessorKey: "isActive",
        sortable: true,
        sortKey: "isActive",
        cell: (item) => item.status === 'completed' ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Completed</span>
        ) : item.isActive ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>
        ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Inactive</span>
        )
    },
    {
        header: "Actions",
        cellClassName: "text-right",
        cell: (item) => (
            <div className="flex items-center justify-end gap-2">
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-gray-500 hover:text-gray-900 rounded-lg"
                    onClick={() => onEdit(item)}
                    title="Edit"
                >
                    <Edit2 className="w-4 h-4" />
                </Button>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-gray-500 hover:text-[#2B87C2] rounded-lg"
                    onClick={() => onDuplicate(item)}
                    title="Duplicate"
                >
                    <Copy className="w-4 h-4" />
                </Button>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-lg"
                    onClick={() => onDelete(item.id)}
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
        )
    }
];

// Component: EmailLogsTable.tsx - Email logs columns
export const getEmailLogsColumns = (
    onViewPayloadClick: (payload: any) => void
): ColumnDef<any>[] => [
    {
        header: "Date / Time",
        accessorKey: "executedAt",
        sortable: true,
        sortKey: "executedAt",
        cell: (item) => <span className="font-medium text-gray-900 whitespace-nowrap">{new Date(item.executedAt).toLocaleString()}</span>
    },
    {
        header: "Trigger Name",
        accessorKey: "triggerName",
        sortable: true,
        sortKey: "triggerName",
        cell: (item) => <span className="text-[#1E293B] font-semibold">{item.triggerName}</span>
    },
    {
        header: "Template ID",
        accessorKey: "templateId",
        sortable: true,
        sortKey: "templateId",
        cell: (item) => <span className="text-gray-500 text-xs">{item.templateId}</span>
    },
    {
        header: "Recipient",
        accessorKey: "recipientEmail",
        sortable: true,
        sortKey: "recipientEmail",
        cell: (item) => (
            <div className="flex flex-col">
                <span className="font-medium text-gray-800">{item.recipientName || "Unknown"}</span>
                <span className="text-xs text-gray-400">{item.recipientEmail}</span>
            </div>
        )
    },
    {
        header: "Status",
        accessorKey: "status",
        sortable: true,
        sortKey: "status",
        cell: (item) => item.status === 'SUCCESS' ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Success</span>
        ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 cursor-help" title={item.errorMsg || 'Failed'}>Failed</span>
        )
    },
    {
        header: "Payload",
        cellClassName: "text-right",
        cell: (item) => (
            <button 
                onClick={() => onViewPayloadClick(item.dataPayload)}
                className="p-2 text-gray-500 hover:text-[#2B87C2] rounded-lg hover:bg-[#2B87C2]/10 transition-colors"
                title="View Data Payload"
            >
                <Eye className="w-4 h-4" />
            </button>
        )
    }
];

// Component: NotificationLogsTable.tsx - Notification logs columns
export const getNotificationLogsColumns = (
    onViewPayloadClick: (payload: any) => void
): ColumnDef<any>[] => [
    {
        header: "Date / Time",
        accessorKey: "executedAt",
        sortable: true,
        sortKey: "executedAt",
        cell: (item) => <span className="font-medium text-gray-900 whitespace-nowrap">{new Date(item.executedAt).toLocaleString()}</span>
    },
    {
        header: "Trigger Name",
        accessorKey: "triggerName",
        sortable: true,
        sortKey: "triggerName",
        cell: (item) => <span className="text-[#1E293B] font-semibold">{item.triggerName}</span>
    },
    {
        header: "Event ID",
        accessorKey: "eventId",
        sortable: true,
        sortKey: "eventId",
        cell: (item) => <span className="text-gray-500 text-xs">{item.eventId}</span>
    },
    {
        header: "Recipient",
        accessorKey: "recipientEmail",
        sortable: true,
        sortKey: "recipientEmail",
        cell: (item) => (
            <div className="flex flex-col">
                <span className="font-medium text-gray-800">{item.recipientName || "Unknown"}</span>
                <span className="text-xs text-gray-400">{item.recipientEmail}</span>
            </div>
        )
    },
    {
        header: "Status",
        accessorKey: "status",
        sortable: true,
        sortKey: "status",
        cell: (item) => item.status === 'SUCCESS' ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Success</span>
        ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 cursor-help" title={item.errorMsg || 'Failed'}>Failed</span>
        )
    },
    {
        header: "Payload",
        cellClassName: "text-right",
        cell: (item) => (
            <button 
                onClick={() => onViewPayloadClick(item.dataPayload)}
                className="p-2 text-gray-500 hover:text-[#2B87C2] rounded-lg hover:bg-[#2B87C2]/10 transition-colors"
                title="View Data Payload"
            >
                <Eye className="w-4 h-4" />
            </button>
        )
    }
];

export const EVENTS = [
    { id: "01_pending_meeting_reminder.html", name: "Pending Meeting Reminder" },
    { id: "02_weekly_compliance_digest.html", name: "Weekly Compliance Digest" },
    { id: "03_new_referral.html", name: "New Referral" },
    { id: "04_referral_assigned.html", name: "Referral Assigned" },
    { id: "04b_referral_reassigned.html", name: "Referral Reassigned" },
    { id: "05_referral_status_change.html", name: "Referral Status Change" },
    { id: "07_referral_lapsed.html", name: "Referral Lapsed Warning" },
    { id: "08_staff_welcome.html", name: "Staff Welcome" },
    { id: "09_staff_deactivated.html", name: "Staff Deactivated" },
    { id: "09b_staff_deactivated_open_referrals.html", name: "Staff Deactivated (Open Referrals)" },
    { id: "11_new_support_ticket.html", name: "New Support Ticket" },
    { id: "12_ticket_status.html", name: "Ticket Resolved" }
];

export const TEMPLATES = EVENTS;
