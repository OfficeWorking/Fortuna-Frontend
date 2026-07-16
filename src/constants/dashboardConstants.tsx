import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ColumnDef } from "@/components/shared/AppTable";

export interface Ticket {
    id: string;
    name: string;
    department: string;
    status: "Open" | "In Progress" | "Resolved";
    date: string;
}

export interface Contact {
    name: string;
    referralBy: string;
    email: string;
    date: string;
    phoneNumber: string;
    services: string;
}

// RecentTicketsTable columns
export const recentTicketsColumns: ColumnDef<Ticket>[] = [
    { header: "Ticket ID", accessorKey: "id", cellClassName: "text-xs" },
    { header: "Client Name", accessorKey: "name", cellClassName: "text-xs font-semibold" },
    { header: "Department", accessorKey: "department", cellClassName: "text-xs" },
    {
        header: "Status",
        cell: (item) => (
            <Badge className={cn(
                "text-[10px] py-0 px-2 rounded-sm font-medium border-none",
                item.status === "Open" ? "bg-[#73C14F] text-white" :
                    item.status === "In Progress" ? "bg-[#FB923C] text-white" :
                        "bg-[#2B87C2] text-white"
            )}>
                {item.status}
            </Badge>
        )
    },
    { header: "Date", accessorKey: "date", cellClassName: "text-xs" },
];

// RecentContactsTable columns
export const recentContactsColumns: ColumnDef<Contact>[] = [
    { header: "Client Name", accessorKey: "name", cellClassName: "text-xs font-semibold" },
    { header: "Referral By", accessorKey: "referralBy", cellClassName: "text-xs" },
    { header: "Email", accessorKey: "email", cellClassName: "text-xs text-blue-500" },
    { header: "Date", accessorKey: "date", cellClassName: "text-xs" },
    { header: "Phone Number", accessorKey: "phoneNumber", cellClassName: "text-xs" },
    { header: "Services", accessorKey: "services", cellClassName: "text-xs" },
];
