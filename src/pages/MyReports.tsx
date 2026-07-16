import { useState } from "react";
import { useGetMyReportsQuery } from "@/hooks/queries/useReportQueries";
import { useDeleteReportMutation } from "@/hooks/mutations/useReportMutations";
import { AppTable } from "@/components/shared/AppTable";
import { getMyReportsColumns } from "@/constants/reportConstants";

export default function MyReports() {
  const { data: reports, isPending, isFetching } = useGetMyReportsQuery();
  const deleteMutation = useDeleteReportMutation();

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | "">("");

  const columns = getMyReportsColumns(
    (item) => window.open(item.fileUrl, "_blank"),
    (item) => deleteMutation.mutate(item.id),
    deleteMutation.isPending
  );

  // filter
  const filteredReports = (reports || []).filter((report: any) => {
    if (!search) return true;
    const lower = search.toLowerCase();
    return (
      (report.reportName || "").toLowerCase().includes(lower) ||
      (report.tableName || "").toLowerCase().includes(lower) ||
      (report.fileFormat || "").toLowerCase().includes(lower)
    );
  });

  // sort
  const sortedReports = [...filteredReports].sort((a: any, b: any) => {
    if (!sortBy || !sortOrder) return 0;
    let valA = a[sortBy];
    let valB = b[sortBy];

    if (sortBy === 'createdAt') {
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
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden space-y-4 p-2 w-full">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl lg:text-2xl font-bold text-gray-900">My Reports</h1>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        <AppTable 
          isLoading={isPending} 
          isFetching={isFetching}
          data={sortedReports}
          columns={columns}
          emptyMessage="You haven't generated any reports yet."
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search reports..."
          onSort={(key, direction) => {
            setSortBy(key);
            setSortOrder(direction);
          }}
          sortBy={sortBy}
          sortOrder={sortOrder}
        />
      </div>
    </div>
  );
}
