import { useState, useEffect } from "react";
import { fetchNotificationLogs } from "@/api/logsAPI";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppTable } from "@/components/shared/AppTable";
import { getNotificationLogsColumns } from "@/constants/emailTriggerConstants";
import { toast } from "sonner";

export default function NotificationLogsTable() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedPayload, setSelectedPayload] = useState<any | null>(null);

    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc" | "">("");

    const loadLogs = async (p: number) => {
        try {
            setLoading(true);
            const res = await fetchNotificationLogs(p, 50);
            setLogs(res.data || []);
            setTotalPages(res.meta?.totalPages || 1);
        } catch (e) {
            toast.error("Failed to load notification logs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLogs(page);
    }, [page]);

    const columns = getNotificationLogsColumns(setSelectedPayload);

    // filter
    const filteredLogs = logs.filter(log => {
        if (!search) return true;
        const lower = search.toLowerCase();
        return (
            (log.triggerName || "").toLowerCase().includes(lower) ||
            (log.eventId || "").toLowerCase().includes(lower) ||
            (log.recipientName || "").toLowerCase().includes(lower) ||
            (log.recipientEmail || "").toLowerCase().includes(lower) ||
            (log.status || "").toLowerCase().includes(lower)
        );
    });

    // sort
    const sortedLogs = [...filteredLogs].sort((a, b) => {
        if (!sortBy || !sortOrder) return 0;
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (sortBy === 'executedAt') {
            valA = new Date(valA).getTime();
            valB = new Date(valB).getTime();
        } else {
            valA = typeof valA === 'string' ? valA.toLowerCase() : valA;
            valB = typeof valB === 'string' ? valB.toLowerCase() : valB;
        }

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
    });

    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col">
            <div className="flex-1 min-h-0 flex flex-col">
                <AppTable
                    isLoading={loading}
                    data={sortedLogs}
                    columns={columns}
                    emptyMessage="No notification logs found."
                    search={search}
                    onSearchChange={setSearch}
                    searchPlaceholder="Search logs..."
                    onSort={(key, direction) => {
                        setSortBy(key);
                        setSortOrder(direction);
                    }}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    pagination={{
                        currentPage: page,
                        totalPages: totalPages,
                        limit: 50,
                        onPageChange: (p) => setPage(p),
                        onLimitChange: () => {}
                    }}
                />
            </div>

            <Dialog open={!!selectedPayload} onOpenChange={(open) => !open && setSelectedPayload(null)}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Data Payload</DialogTitle>
                    </DialogHeader>
                    <div className="bg-slate-950 p-4 rounded-lg overflow-x-auto">
                        <pre className="text-green-400 text-xs font-mono">
                            {JSON.stringify(selectedPayload, null, 2)}
                        </pre>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
