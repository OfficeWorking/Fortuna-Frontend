import { format } from "date-fns";
import type { ColumnDef } from "@/components/shared/AppTable";
import type { Client, HubspotDeal } from "@/types";

// Page: Clients.tsx
export const clientColumns: ColumnDef<Client>[] = [
    {
        header: "Service",
        accessorKey: "service",
        headerClassName: "pl-6",
        cellClassName: "pl-6 text-gray-700 font-medium",
        sortable: true,
        sortKey: "service"
    },
    {
        header: "Contact Name",
        accessorKey: "contactName",
        cellClassName: "text-gray-700",
        sortable: true,
        sortKey: "fullName"
    },
    {
        header: "Email",
        accessorKey: "email",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "email"
    },
    {
        header: "Phone",
        accessorKey: "phone",
        cellClassName: "text-gray-600 tabular-nums",
        sortable: true,
        sortKey: "phone"
    },
    {
        header: "Status",
        accessorKey: "status",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "dealStatus"
    },
    {
        header: "First Owner",
        accessorKey: "firstOwnerName",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "contactOwnerName"
    },
    {
        header: "Second Owner",
        accessorKey: "secondOwnerName",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "secondContactOwnerName"
    },
];

// Page: admin/Clients.tsx (Deals tab)
export const adminClientDealsColumns: ColumnDef<any>[] = [
    {
        header: "Service",
        accessorKey: "service",
        cell: (item) => <span className="font-medium text-gray-900">{item.service || "-"}</span>,
        sortable: true,
        sortKey: "service"
    },
    {
        header: "Contact Name",
        accessorKey: "fullName",
        cell: (item) => <span className="text-gray-700">{item.fullName}</span>,
        sortable: true,
        sortKey: "fullName"
    },
    {
        header: "Email",
        accessorKey: "email",
        cell: (item) => <span className="text-gray-600">{item.email}</span>,
        sortable: true,
        sortKey: "email"
    },
    {
        header: "Phone",
        accessorKey: "phone",
        cell: (item) => <span className="text-gray-600">{item.phone}</span>,
        sortable: true,
        sortKey: "phone"
    },
    {
        header: "Status",
        accessorKey: "dealStatus",
        sortable: true,
        cell: (item) => (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">
                {item.dealStatus || "Unknown"}
            </span>
        )
    },
    {
        header: "First Owner",
        accessorKey: "contactOwnerName",
        sortable: true,
        cell: (item) => <span className="text-gray-600 text-sm">{item.contactOwnerName || "-"}</span>
    },
    {
        header: "Second Owner",
        accessorKey: "secondContactOwnerName",
        sortable: true,
        cell: (item) => <span className="text-gray-600 text-sm">{item.secondContactOwnerName || "-"}</span>
    }
];

// Page: admin/Clients.tsx (All Clients tab)
export const adminAllClientsColumns: ColumnDef<any>[] = [
    {
        header: "Service",
        accessorKey: "service",
        cell: (item) => <span className="font-medium text-gray-900">{item.service || "-"}</span>,
        sortable: true,
        sortKey: "service"
    },
    {
        header: "Full Name",
        accessorKey: "fullName",
        cell: (item) => <span className="text-gray-700">{item.fullName}</span>,
        sortable: true,
        sortKey: "fullName"
    },
    {
        header: "Email",
        accessorKey: "email",
        sortable: true,
        cell: (item) => <span className="text-gray-600">{item.email}</span>
    },
    {
        header: "Phone",
        accessorKey: "phone",
        cell: (item) => <span className="text-gray-600">{item.phone}</span>,
        sortable: true,
        sortKey: "phone"
    },
    {
        header: "Created At",
        accessorKey: "createdAt",
        sortable: true,
        cell: (item) => <span className="text-gray-500">{item.createdAt ? format(new Date(item.createdAt), "MM/dd/yyyy") : "-"}</span>
    }
];

// Page: HubspotDeals.tsx
export const hubspotDealColumns: ColumnDef<HubspotDeal>[] = [
    {
        header: "Deal Name",
        accessorKey: "dealName",
        headerClassName: "pl-6",
        cellClassName: "pl-6 text-gray-700 font-medium",
        sortable: true,
        sortKey: "dealName"
    },
    {
        header: "Pipeline",
        accessorKey: "pipeline",
        cellClassName: "text-gray-700",
        sortable: true,
        sortKey: "pipeline"
    },
    {
        header: "Deal Stage",
        accessorKey: "dealStage",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "dealStage",
        cell: (item: HubspotDeal) => {
            const mapper: Record<string, string> = {
                "appointmentscheduled": "Enquiry Stage",
                "qualifiedtobuy": "On Hold",
                "presentationscheduled": "Appointment Schedule",
                "decisionmakerboughtin": "Qualified To Buy",
                "contractsent": "Contract Sent",
                "closedwon": "Closed Won",
                "closedlost": "Closed Lost",
                "3467344581": "Closed Won",
                "3468505846": "Closed Lost"
            };
            return mapper[item.dealStage] || item.dealStage || "-";
        }
    },
    {
        header: "Amount",
        accessorKey: "amount",
        cellClassName: "text-gray-600 tabular-nums",
        sortable: true,
        sortKey: "amount"
    },
    {
        header: "Services",
        accessorKey: "services",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "services"
    },
    {
        header: "Create Date",
        accessorKey: "hubspotCreatedAt",
        cellClassName: "text-gray-500 text-sm",
        sortable: true,
        sortKey: "hubspotCreatedAt"
    },
];

// Page: admin/HubspotDeals.tsx
export const adminHubspotDealColumns: ColumnDef<HubspotDeal>[] = [
    {
        header: "Deal Name",
        accessorKey: "dealName",
        headerClassName: "pl-6",
        cellClassName: "pl-6 text-gray-700 font-medium",
        sortable: true,
        sortKey: "dealName"
    },
    {
        header: "Pipeline",
        accessorKey: "pipeline",
        cellClassName: "text-gray-700",
        sortable: true,
        sortKey: "pipeline"
    },
    {
        header: "Deal Stage",
        accessorKey: "dealStage",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "dealStage",
        cell: (item: HubspotDeal) => {
            const mapper: Record<string, string> = {
                "appointmentscheduled": "Enquiry Stage",
                "qualifiedtobuy": "On Hold",
                "presentationscheduled": "Appointment Schedule",
                "decisionmakerboughtin": "Qualified To Buy",
                "contractsent": "Contract Sent",
                "closedwon": "Closed Won",
                "closedlost": "Closed Lost",
                "3467344581": "Closed Won",
                "3468505846": "Closed Lost"
            };
            return mapper[item.dealStage] || item.dealStage || "-";
        }
    },
    {
        header: "Amount",
        accessorKey: "amount",
        cellClassName: "text-gray-600 tabular-nums",
        sortable: true,
        sortKey: "amount"
    },
    {
        header: "Services",
        accessorKey: "services",
        cellClassName: "text-gray-600",
        sortable: true,
        sortKey: "services"
    },
    {
        header: "Owner Name",
        accessorKey: "hubspotOwnerName",
        cellClassName: "text-gray-600 text-sm",
        sortable: true,
        sortKey: "hubspotOwnerName"
    },
    {
        header: "Create Date",
        accessorKey: "hubspotCreatedAt",
        cellClassName: "text-gray-500 text-sm",
        sortable: true,
        sortKey: "hubspotCreatedAt"
    },
];
