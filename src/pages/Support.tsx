import { Headset } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppTable } from "@/components/shared/AppTable";
import { openModal } from "@/stores/modalStore";
import RaiseTicketModal from "@/components/features/Support/RaiseTicketModal";
import { useAuthStore } from "@/stores/auth";
import { useGetTicketsRaisedByQuery } from "@/hooks/api/useTicketQueries";
import { getTicketsRaisedBy } from "@/api/ticketAPI";
import { useTicketTableColumns, useTicketStats } from "@/hooks/useTicketTableColumns";
import { getDownloadUrl } from "@/api/documentAPI";
import { useTableState } from "@/hooks/useTableState";
export default function Support() {
    const { currentUser } = useAuthStore();
    const { state, updateState } = useTableState();
    const { data: ticketRes, isLoading, isFetching } = useGetTicketsRaisedByQuery(currentUser?.userId || "", state);

    const tickets = ticketRes?.data?.tickets || [];
    const pagination = ticketRes?.data?.pagination;

    const fetchFullData = async () => {
        const fullParams = {
            ...state,
            limit: 100000,
            page: 1
        };
        const res = await getTicketsRaisedBy(currentUser?.userId || "", fullParams);
        return res?.data?.tickets || [];
    };

    const handleRaiseTicket = () => {
        openModal(<RaiseTicketModal />, "", "", "640px");
    };

    const handleDownload = async (key: string) => {
        try {
            const res = await getDownloadUrl(key, currentUser?.userId || "");
            if (res.data?.url) {
                window.open(res.data.url, "_blank");
            }
        } catch (err) {
            console.error("Failed to get download URL:", err);
        }
    };

    const columns = useTicketTableColumns({
        isAdmin: false,
        onDownload: handleDownload
    });

    const { openCount, inProgressCount, resolvedCount, closedCount } = useTicketStats(tickets);

    return (
        <div className="p-2 space-y-10 w-full flex-1 min-h-0 overflow-y-scroll flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-xl lg:text-2xl font-bold text-gray-900">My Ticket</h1>
                <div className="flex items-center gap-4">
                    <div className="flex gap-4">
                        <div className="bg-white px-4 py-2.5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between min-w-[130px]">
                            <span className="text-gray-600 font-medium text-sm">Open</span>
                            <span className="text-gray-900 font-bold ml-4">{openCount.toString().padStart(2, '0')}</span>
                        </div>
                        <div className="bg-white px-4 py-2.5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between min-w-[130px]">
                            <span className="text-gray-600 font-medium text-sm">In Progress</span>
                            <span className="text-gray-900 font-bold ml-4">{inProgressCount.toString().padStart(2, '0')}</span>
                        </div>
                        <div className="bg-white px-4 py-2.5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between min-w-[130px]">
                            <span className="text-gray-600 font-medium text-sm">Resolved</span>
                            <span className="text-gray-900 font-bold ml-4">{resolvedCount.toString().padStart(2, '0')}</span>
                        </div>
                        <div className="bg-white px-4 py-2.5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between min-w-[130px]">
                            <span className="text-gray-600 font-medium text-sm">Closed</span>
                            <span className="text-gray-900 font-bold ml-4">{closedCount.toString().padStart(2, '0')}</span>
                        </div>
                    </div>
                    <Button
                        onClick={handleRaiseTicket}
                        variant="outline"
                        className="h-10 border-gray-200 rounded-xl px-4 flex items-center gap-2 font-semibold text-gray-700 hover:bg-gray-50 transition-all border shadow-sm"
                    >
                        <Headset className="h-4 w-4" />
                        Raise a Ticket
                    </Button>
                </div>
            </div>

            <div className="flex flex-col justify-start gap-x-4 w-full mt-8">
                <div className="flex-1 min-h-0 flex flex-col mx-2 w-full">
                    <AppTable isLoading={isLoading} isFetching={isFetching} 
                            data={tickets} 
                            fetchFullData={fetchFullData}
                            columns={columns} 
                            emptyMessage="No tickets found. Raise a new ticket to get started." 
                            onSort={(key, direction) => updateState({ sortBy: key, sortOrder: direction })}
                            sortBy={state.sortBy}
                            sortOrder={state.sortOrder}
                            search={state.search}
                            onSearchChange={(value) => updateState({ search: value })}
                            searchPlaceholder="Search tickets..."
                            filterConfigs={[
                                {
                                    key: "status",
                                    placeholder: "Status",
                                    options: [
                                        { label: "Open", value: "OPEN" },
                                        { label: "In Progress", value: "IN_PROGRESS" },
                                        { label: "Resolved", value: "RESOLVED" },
                                        { label: "Closed", value: "CLOSED" },
                                    ]
                                }
                            ]}
                            filters={state.filters}
                            onFilterChange={(key, value) => {
                                updateState({
                                    filters: { [key]: value }
                                });
                            }}
                            onClearFilters={() => {
                                const clearedFilters: Record<string, string> = {};
                                Object.keys(state.filters || {}).forEach(k => {
                                    clearedFilters[k] = "";
                                });
                                updateState({ filters: clearedFilters });
                            }}
                            pagination={pagination ? {
                                currentPage: pagination.currentPage,
                                totalPages: pagination.totalPages,
                                limit: state.limit,
                                onPageChange: (page) => updateState({ page }),
                                onLimitChange: (limit) => updateState({ limit, page: 1 })
                            } : undefined}
                            tableName="Ticket"
                        />
                </div>
            </div>
        </div>
    );
}
