import { Link2, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ColumnDef } from "@/components/shared/AppTable";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ticketStatuses } from "@/constants/ticketConstants";
import { format } from "date-fns";

interface UseTicketTableColumnsProps {
    isAdmin?: boolean;
    onStatusChange?: (ticketId: string, newStatus: string) => void;
    onDownload?: (key: string) => void;
}

export const useTicketTableColumns = ({
    isAdmin = false,
    onStatusChange,
    onDownload,
}: UseTicketTableColumnsProps) => {

    const columns: ColumnDef<any>[] = [
        {
            header: "Name",
            cell: (item) => <span className="text-gray-900 font-medium">{item.onBehalfOfName || item.createdByName}</span>,
            sortable: true,
            sortKey: "createdByName"
        },
        {
            header: "Email",
            cell: (item) => <span className="text-gray-600">{item.onBehalfOfEmail || item.createdByEmail}</span>,
            sortable: true,
            sortKey: "createdByEmail"
        },
        {
            header: "Subject",
            accessorKey: "subject",
            cell: (item) => <span className="text-gray-600">{item.subject}</span>,
            sortable: true,
        },
        {
            header: "Documents",
            cell: (item) => {
                const urls = item.ticketDocumentUrls || [];
                const isClosed = item.ticketStatus === ticketStatuses.CLOSED;

                if (urls.length === 0) return <span className="text-gray-400 text-xs italic">No documents</span>;
                return (
                    <div className="flex flex-col gap-1">
                        {urls.map((url: string, idx: number) => (
                            <button
                                key={idx}
                                disabled={isClosed}
                                onClick={() => !isClosed && onDownload?.(url)}
                                className={cn(
                                    "flex items-center gap-1.5 text-[10px] font-medium truncate max-w-[100px] text-left transition-all",
                                    isClosed
                                        ? "text-gray-400 cursor-not-allowed"
                                        : "text-[#2B87C2] hover:underline"
                                )}
                            >
                                <Link2 className="h-3 w-3 rotate-[-45deg]" />
                                <span>Doc {idx + 1}</span>
                            </button>
                        ))}
                    </div>
                );
            },
            sortable: true,
            sortKey: "ticketDocumentUrls"
        },
        {
            header: "Date",
            cell: (item) => <span className="text-gray-500">{format(new Date(item.createdAt), "MM/dd/yyyy")}</span>,
            sortable: true,
            sortKey: "createdAt"
        },
        {
            header: "Status",
            accessorKey: "ticketStatus",
            sortable: true,
            headerClassName: "text-right pr-6",
            cellClassName: "text-right pr-6",
            cell: (item) => {
                if (isAdmin && onStatusChange) {
                    return (
                        <div className="flex justify-end">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-6 px-2 py-0 text-xs gap-1 font-medium hover:bg-gray-100 rounded-lg">
                                        {item.ticketStatus}
                                        <ChevronDown className="w-3 h-3 text-gray-400" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-40 rounded-xl border-gray-100 shadow-xl">
                                    {Object.values(ticketStatuses).map((status) => (
                                        <DropdownMenuItem
                                            key={status}
                                            onClick={() => onStatusChange(item.id, status)}
                                            className="gap-2 focus:bg-[#2B87C2]/5 focus:text-[#2B87C2] cursor-pointer"
                                        >
                                            <div className={cn(
                                                "w-4 h-4 border rounded flex items-center justify-center transition-colors",
                                                item.ticketStatus === status ? "bg-[#1E1B4B] border-[#1E1B4B]" : "border-gray-300"
                                            )}>
                                                {item.ticketStatus === status && <Check className="w-3 h-3 text-white" />}
                                            </div>
                                            {status}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    );
                }

                return (
                    <div className="flex justify-end">
                        <span className={`font-medium px-2 py-0.5 rounded-full text-[10px] ${item.ticketStatus === ticketStatuses.OPEN ? "bg-blue-50 text-blue-600" :
                            item.ticketStatus === ticketStatuses.IN_PROGRESS ? "bg-amber-50 text-amber-600" :
                                item.ticketStatus === ticketStatuses.RESOLVED ? "bg-green-50 text-green-600" :
                                    "bg-gray-50 text-gray-600"
                            }`}>
                            {item.ticketStatus}
                        </span>
                    </div>
                );
            },
        },
        {
            header: "Picked Up By",
            cell: (item) => (
                <div className="flex flex-col">
                    <span className="text-gray-900 font-medium text-xs">
                        {item.pickedUpByName || (item.ticketStatus === ticketStatuses.OPEN ? "N/A" : "Unknown")}
                    </span>
                    {item.pickedUpByEmail && (
                        <span className="text-gray-400 text-[10px]">{item.pickedUpByEmail}</span>
                    )}
                </div>
            ),
            sortable: true,
            sortKey: "pickedUpByName"
        },
    ];

    return columns;
};

export const useTicketStats = (tickets: any[]) => {
    const openCount = tickets.filter((t) => t.ticketStatus === ticketStatuses.OPEN).length;
    const inProgressCount = tickets.filter((t) => t.ticketStatus === ticketStatuses.IN_PROGRESS).length;
    const resolvedCount = tickets.filter((t) => t.ticketStatus === ticketStatuses.RESOLVED).length;
    const closedCount = tickets.filter((t) => t.ticketStatus === ticketStatuses.CLOSED).length;

    return {
        openCount,
        inProgressCount,
        resolvedCount,
        closedCount
    };
};
