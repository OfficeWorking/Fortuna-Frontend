import { format } from "date-fns";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ColumnDef } from "@/components/shared/AppTable";
import type { Referral } from "@/types";

// Page: Referrals.tsx - Meeting reports columns (pure static)
export const meetingReportColumns: ColumnDef<any>[] = [
    {
        header: "Staff Member",
        accessorKey: "staffName",
        gridWidth: "minmax(160px, 1.5fr)",
        cellClassName: "font-semibold text-gray-900",
        sortable: true,
        sortKey: "staffName",
        cell: (item: any) => item.staffName || "Unknown"
    },
    {
        header: "Client / Topic",
        gridWidth: "minmax(160px, 1.5fr)",
        cellClassName: "text-gray-700",
        sortable: true,
        sortKey: "clientName",
        cell: (item: any) => item.clientName || item.purposeOfMeeting || "N/A"
    },
    {
        header: "Client Email",
        accessorKey: "clientEmail",
        gridWidth: "minmax(180px, 2fr)",
        cellClassName: "text-gray-500",
        sortable: true,
        sortKey: "clientEmail",
        cell: (item: any) => item.clientEmail || "N/A"
    },
    {
        header: "Status / Type",
        gridWidth: "minmax(140px, 1.5fr)",
        sortable: true,
        sortKey: "status",
        cell: (item: any) => {
            let badgeClass = "bg-gray-100 text-gray-600";
            let badgeText = "Unknown";

            if (item.status === "PENDING_DETAILS") {
                badgeClass = "bg-yellow-50 text-yellow-600";
                badgeText = "Pending Details";
            } else if (item.status === "COMPLETED") {
                if (item.meetingType === "CLIENT") {
                    badgeClass = "bg-blue-50 text-blue-600";
                    badgeText = "Client Meeting";
                } else {
                    badgeClass = "bg-gray-100 text-gray-600";
                    badgeText = "Non-Client Meeting";
                }
            }

            return (
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badgeClass}`}>
                    {badgeText}
                </span>
            );
        }
    },
    {
        header: "Referral Created?",
        gridWidth: "120px",
        cell: (item: any) => {
            const created = item.status === "COMPLETED" && item.wantsReferral;
            return (
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${created ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-600'}`}>
                    {created ? "Yes" : "No"}
                </span>
            );
        }
    },
    {
        header: "Background Summary",
        accessorKey: "backgroundSummary",
        gridWidth: "minmax(200px, 2.5fr)",
        cellClassName: "text-gray-500 text-xs",
        cell: (item: any) => item.backgroundSummary || item.reason || "N/A"
    },
    {
        header: "Date",
        accessorKey: "createdAt",
        gridWidth: "100px",
        cellClassName: "text-gray-500 tabular-nums",
        sortable: true,
        sortKey: "createdAt",
        cell: (item: any) => new Date(item.createdAt).toLocaleDateString()
    }
];

// Page: Referrals.tsx - Referral columns (parameterized for role tabs & view callback)
export const getReferralColumns = (
    isReferredToMe: boolean,
    isReferredByMe: boolean,
    onViewClick: (referral: Referral) => void
): ColumnDef<Referral>[] => [
    {
        header: isReferredToMe ? "Referred By" : (isReferredByMe ? "Referred To" : "Referred By"),
        gridWidth: "minmax(150px, 2fr)",
        headerClassName: "pl-6",
        cellClassName: "pl-6 text-gray-600 font-medium",
        cell: (item: Referral) => {
            if (isReferredByMe) {
                if (!item.assignedToId) return "Pending Assignment";
                return item.referrarName || "Assigned";
            }
            return item.createdByName;
        },
        sortable: true,
        sortKey: "createdByName"
    },
    {
        header: "Email",
        gridWidth: "minmax(180px, 2fr)",
        cellClassName: "text-gray-500",
        cell: (item: Referral) => {
            if (isReferredByMe) {
                if (!item.assignedToId) return "Pending Assignment";
                return item.referrarEmail || "";
            }
            return item.createdByEmail;
        },
        sortable: true,
        sortKey: "createdByEmail"
    },
    {
        header: "Client's Name",
        accessorKey: "clientName",
        gridWidth: "minmax(140px, 1.5fr)",
        headerClassName: "whitespace-nowrap",
        cellClassName: "text-gray-900 font-semibold",
        sortable: true,
        sortKey: "clientName"
    },
    {
        header: "Client's Email",
        accessorKey: "clientEmail",
        gridWidth: "minmax(180px, 2fr)",
        headerClassName: "whitespace-nowrap",
        cellClassName: "text-gray-500",
        sortable: true,
        sortKey: "clientEmail"
    },
    {
        header: "Phone",
        accessorKey: "clientPhone",
        gridWidth: "minmax(120px, 1fr)",
        cellClassName: "text-gray-600 tabular-nums",
        sortable: true,
        sortKey: "clientPhone"
    },
    {
        header: "Department",
        accessorKey: "departmentName",
        gridWidth: "minmax(140px, 1.5fr)",
        cellClassName: "text-gray-600",
        cell: (item: Referral) => item.departmentName || "N/A",
        sortable: true,
        sortKey: "departmentName"
    },
    {
        header: "Services",
        accessorKey: "serviceName",
        gridWidth: "minmax(140px, 1.5fr)",
        cellClassName: "text-gray-600",
        cell: (item: Referral) => item.serviceName || "N/A",
        sortable: true,
        sortKey: "serviceName"
    },
    {
        header: "Date",
        accessorKey: "createdAt",
        gridWidth: "minmax(100px, 1fr)",
        cellClassName: "text-gray-600 tabular-nums",
        sortable: true,
        sortKey: "createdAt",
        cell: (item: Referral) => new Date(item.createdAt).toLocaleDateString()
    },
    {
        header: "Status",
        gridWidth: "minmax(100px, 1fr)",
        sortable: true,
        sortKey: "status",
        cell: (item: Referral) => (
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${item.status === 'OPEN' ? 'bg-blue-50 text-blue-600' :
                item.status === 'ONBOARDING' ? 'bg-green-50 text-green-600' :
                    'bg-gray-50 text-gray-600'
                }`}>
                {item.status}
            </span>
        ),
    },
    {
        header: "",
        headerClassName: "w-[80px]",
        cellClassName: "pr-4 text-right",
        cell: (item: Referral) => (
            <Button
                variant="outline"
                size="sm"
                className="h-8 shadow-sm text-xs font-bold border-gray-200 text-[#2B87C2] bg-white hover:bg-gray-50 uppercase tracking-widest px-4 rounded-xl whitespace-nowrap"
                onClick={() => onViewClick(item)}
            >
                View
            </Button>
        ),
    },
];

// Page: admin/Referrals.tsx - Referral columns
export const adminReferralColumns: ColumnDef<Referral>[] = [
    {
        header: "Referrer name",
        accessorKey: "createdByName",
        headerClassName: "pl-6",
        cellClassName: "pl-6 text-gray-600 font-medium",
        sortable: true,
        sortKey: "createdByName"
    },
    {
        header: "Email",
        accessorKey: "createdByEmail",
        cellClassName: "text-gray-500",
        sortable: true,
        sortKey: "createdByEmail"
    },
    {
        header: "Client's Name",
        accessorKey: "clientName",
        headerClassName: "whitespace-nowrap",
        cellClassName: "text-gray-900 font-semibold",
        sortable: true,
        sortKey: "clientName"
    },
    {
        header: "Client's Email",
        accessorKey: "clientEmail",
        headerClassName: "whitespace-nowrap",
        cellClassName: "text-gray-500",
        sortable: true,
        sortKey: "clientEmail"
    },
    {
        header: "Phone",
        accessorKey: "clientPhone",
        cellClassName: "text-gray-600 tabular-nums",
        sortable: true,
        sortKey: "clientPhone"
    },
    {
        header: "Department",
        accessorKey: "departmentName",
        cellClassName: "text-gray-600",
        cell: (item: Referral) => item.departmentName || "N/A",
        sortable: true,
        sortKey: "departmentName"
    },
    {
        header: "Services",
        accessorKey: "serviceName",
        cellClassName: "text-gray-600",
        cell: (item: Referral) => item.serviceName || "N/A",
        sortable: true,
        sortKey: "serviceName"
    },
    {
        header: "Date",
        accessorKey: "createdAt",
        cellClassName: "text-gray-600 tabular-nums",
        sortable: true,
        sortKey: "createdAt",
        cell: (item: Referral) => new Date(item.createdAt).toLocaleDateString()
    },
    {
        header: "Assigned To",
        accessorKey: "referrarName",
        cellClassName: "text-gray-500 text-sm",
        sortable: true,
        sortKey: "referrarName",
        cell: (item: Referral) => item.assignedToId ? (item.referrarName || "Assigned") : "Pending Assignment"
    },
    {
        header: "Status",
        accessorKey: "status",
        sortable: true,
        sortKey: "status",
        cell: (item: Referral) => (
            <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${item.status === 'OPEN' ? 'bg-blue-50 text-blue-600' :
                    item.status === 'ONBOARDING' ? 'bg-green-50 text-green-600' :
                        'bg-gray-50 text-gray-600'
                    }`}>
                    {item.status}
                </span>
            </div>
        ),
    },
    {
        header: "",
        headerClassName: "w-[40px] pr-6",
        cellClassName: "pr-6 text-right",
        cell: () => (
            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                <MoreVertical size={16} />
            </Button>
        ),
    },
];

// Modal: ClientHistoryModal.tsx - Meeting columns (parameterized for services list)
export const getModalMeetingColumns = (allServices: any[]): ColumnDef<any>[] => [
    {
        header: "Date",
        accessorKey: "createdAt",
        gridWidth: "minmax(120px, 1fr)",
        cell: (item: any) => <span className="text-gray-500">{item.createdAt ? format(new Date(item.createdAt), "MMM dd, yyyy") : "-"}</span>
    },
    {
        header: "Purpose",
        accessorKey: "purposeOfMeeting",
        gridWidth: "minmax(150px, 1.5fr)"
    },
    {
        header: "Services Discussed",
        accessorKey: "servicesDiscussed",
        gridWidth: "minmax(150px, 1.5fr)",
        cell: (item: any) => {
            const svcs = item.servicesDiscussed || [];
            if (!Array.isArray(svcs)) return "-";
            if (svcs.length > 0 && typeof svcs[0] === 'object') {
                return <span className="text-gray-600">{svcs.map((s: any) => s.serviceName).join(", ")}</span>;
            }
            const serviceNames = svcs.map((id: string) => {
                const s = allServices.find((s: any) => s.id === id);
                return s ? s.serviceName : id;
            });
            return <span className="text-gray-600">{serviceNames.join(", ") || "-"}</span>;
        }
    },
    {
        header: "Wants Referral",
        accessorKey: "wantsReferral",
        gridWidth: "120px",
        cell: (item: any) => (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.wantsReferral ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {item.wantsReferral ? "Yes" : "No"}
            </span>
        )
    },
    {
        header: "Reason / Background",
        gridWidth: "minmax(200px, 2fr)",
        cell: (item: any) => (
            <div className="text-xs text-gray-500 whitespace-pre-wrap line-clamp-3">
                {item.wantsReferral ? item.backgroundSummary : item.reason}
            </div>
        )
    }
];

// Modal: ClientHistoryModal.tsx - Referral columns
export const modalReferralColumns: ColumnDef<any>[] = [
    {
        header: "Date",
        accessorKey: "createdAt",
        gridWidth: "minmax(120px, 1fr)",
        cell: (item: any) => <span className="text-gray-500">{item.createdAt ? format(new Date(item.createdAt), "MMM dd, yyyy") : "-"}</span>
    },
    {
        header: "Department",
        accessorKey: "departmentName",
        gridWidth: "minmax(140px, 1.5fr)"
    },
    {
        header: "Service",
        accessorKey: "serviceName",
        gridWidth: "minmax(140px, 1.5fr)"
    },
    {
        header: "Status",
        accessorKey: "status",
        gridWidth: "120px",
        cell: (item: any) => (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                item.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                item.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                item.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                'bg-yellow-100 text-yellow-700'
            }`}>
                {item.status || "OPEN"}
            </span>
        )
    },
    {
        header: "Notes",
        accessorKey: "notes",
        gridWidth: "minmax(200px, 2fr)",
        cell: (item: any) => (
            <div className="text-xs text-gray-500 whitespace-pre-wrap line-clamp-2">
                {item.notes || "-"}
            </div>
        )
    }
];
