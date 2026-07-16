import { useState } from "react";
import { AppTable } from "@/components/shared/AppTable";
import { useQuery } from "@tanstack/react-query";
import { getStaffActivityLogs } from "@/api/activityLogAPI";
import type { ActivityLog, ActivityLogModalProps } from "@/types";
import { CustomSpinner } from "@/components/shared/CustomSpinner";
import { activityLogModalColumns, getContextName } from "@/constants/activityLogConstants";

export function ActivityLogModal({ staffId }: ActivityLogModalProps) {
    const { data: logsData, isLoading, error } = useQuery({
        queryKey: ["staffActivityLogs", staffId],
        queryFn: () => getStaffActivityLogs({ staffId }),
        enabled: !!staffId,
    });

    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc" | "">("");

    // filter
    const filteredLogs = (logsData?.items || []).filter(log => {
      if (!search) return true;
      const lower = search.toLowerCase();
      return (
        (log.actionType || "").toLowerCase().includes(lower) ||
        (getContextName(log) || "").toLowerCase().includes(lower) ||
        (log.activityContent || "").toLowerCase().includes(lower)
      );
    });

    // sort
    const sortedLogs = [...filteredLogs].sort((a, b) => {
      if (!sortBy || !sortOrder) return 0;
      let valA = sortBy === 'context' ? getContextName(a) : a[sortBy as keyof ActivityLog];
      let valB = sortBy === 'context' ? getContextName(b) : b[sortBy as keyof ActivityLog];

      if (sortBy === 'createdAt') {
        valA = new Date(valA as string | number | Date).getTime();
        valB = new Date(valB as string | number | Date).getTime();
      } else {
        valA = typeof valA === 'string' ? valA.toLowerCase() : valA;
        valB = typeof valB === 'string' ? valB.toLowerCase() : valB;
      }

      if (valA! < valB!) return sortOrder === "asc" ? -1 : 1;
      if (valA! > valB!) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return (
        <div className="bg-white p-8 space-y-6">
            <div className="flex flex-col h-[500px]">
                {isLoading ? (
                    <div className="flex-1 flex items-center justify-center p-8"><CustomSpinner /></div>
                ) : error ? (
                    <div className="flex items-center justify-center h-full text-red-500">
                        Failed to load logs
                    </div>
                ) : (
                    <div className="flex-1 min-h-0 flex flex-col">
                        <AppTable
                            data={sortedLogs}
                            columns={activityLogModalColumns}
                            striped
                            search={search}
                            onSearchChange={setSearch}
                            searchPlaceholder="Search logs..."
                            onSort={(key, direction) => {
                                setSortBy(key);
                                setSortOrder(direction);
                            }}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                        />
                    </div>
                )}
                {/* Pagination placeholder - keeping simplified for now as API fetches last 100 */}
                {/* <div className="pt-6 border-t border-gray-55">
                    <AppTablePagination currentPage={1} totalPages={1} />
                </div> */}
            </div>
        </div>
    );
}
