import { format } from "date-fns";
import type { ColumnDef } from "@/components/shared/AppTable";
import type { ActivityLog } from "@/types";

// Helper to parse metadata and get "Service" or context name
export const getContextName = (log: ActivityLog): string => {
    try {
        if (!log.metadata) return log.entityType;
        const meta = JSON.parse(log.metadata);

        if (meta.departmentName) return meta.departmentName;
        if (meta.department) return meta.department; // Some logs use this
        if (meta.departments && Array.isArray(meta.departments)) return meta.departments.join(", ");

        if (meta.serviceName) return meta.serviceName;
        if (meta.services && Array.isArray(meta.services)) return meta.services.join(", ");

        if (meta.ticket) return "Ticket";
        if (meta.referral) return "Referral";

        return log.entityType;
    } catch (e) {
        return log.entityType;
    }
};

// Activity Log Page columns
export const activityLogColumns: ColumnDef<ActivityLog>[] = [
    {
        header: "Date",
        headerClassName: "pl-6",
        cellClassName: "pl-6 text-gray-600 tabular-nums",
        cell: (log) => format(new Date(log.createdAt), "dd/MM/yy"),
        sortable: true,
        sortKey: "createdAt"
    },
    {
        header: "Time",
        cellClassName: "text-gray-600 tabular-nums",
        cell: (log) => format(new Date(log.createdAt), "hh:mm a"),
    },
    {
        header: "Service / Context",
        cellClassName: "text-gray-600",
        cell: (log) => getContextName(log),
    },
    {
        header: "Activity Type",
        accessorKey: "activityType",
        cellClassName: "text-gray-600",
        cell: (log) => (
            <span className="capitalize">
                {log.activityType.replace(/_/g, " ").toLowerCase()}
            </span>
        ),
        sortable: true,
        sortKey: "activityType"
    },
    {
        header: "Action",
        accessorKey: "actionType",
        cellClassName: "text-gray-600 font-medium",
        sortable: true,
        sortKey: "actionType"
    },
    {
        header: "Notes",
        accessorKey: "activityContent",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "activityContent"
    },
];

// Activity Log Modal columns (Staff specific)
export const activityLogModalColumns: ColumnDef<ActivityLog>[] = [
    {
        header: "Action",
        accessorKey: "actionType",
        cellClassName: "font-semibold text-gray-900",
        sortable: true,
        sortKey: "actionType"
    },
    {
        header: "Context",
        cell: (log) => getContextName(log),
        sortable: true,
        sortKey: "context"
    },
    {
        header: "Date",
        cell: (log) => format(new Date(log.createdAt), "dd/MM/yy"),
        sortable: true,
        sortKey: "createdAt"
    },
    {
        header: "Time",
        cell: (log) => format(new Date(log.createdAt), "hh:mm a"),
        sortable: true,
        sortKey: "createdAt"
    },
    {
        header: "Details",
        accessorKey: "activityContent",
        cellClassName: "text-gray-500 text-sm truncat-multiline",
        sortable: true,
        sortKey: "activityContent"
    }
];
