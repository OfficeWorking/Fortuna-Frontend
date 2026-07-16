import { useState } from "react";
import { useGetAllReportsQuery } from "@/hooks/queries/useReportQueries";
import { useDeleteReportMutation, useToggleReportVisibilityMutation } from "@/hooks/mutations/useReportMutations";
import { AppTable } from "@/components/shared/AppTable";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import { openModal } from "@/stores/modalStore";
import { ReportConfigModal } from "@/components/features/reports/ReportConfigModal";
import { getAdminAllReportsColumns } from "@/constants/reportConstants";

export default function AllReports() {
  const { data: reports, isPending, isFetching } = useGetAllReportsQuery();
  const deleteMutation = useDeleteReportMutation();
  const toggleVisibilityMutation = useToggleReportVisibilityMutation();

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | "">("");

  const columns = getAdminAllReportsColumns(
    (item) => window.open(item.fileUrl, "_blank"),
    (item) => toggleVisibilityMutation.mutate({ id: item.id, staffVisible: !item.staffVisible }),
    (item) => deleteMutation.mutate(item.id),
    toggleVisibilityMutation.isPending,
    deleteMutation.isPending
  );

  // filter
  const filteredReports = (reports || []).filter((report: any) => {
    if (!search) return true;
    const lower = search.toLowerCase();
    return (
      (report.reportName || "").toLowerCase().includes(lower) ||
      (report.tableName || "").toLowerCase().includes(lower) ||
      (report.generatedByName || "").toLowerCase().includes(lower) ||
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
        <h1 className="text-xl lg:text-2xl font-bold text-gray-900">All Reports</h1>
        <Button 
          onClick={() => openModal(<ReportConfigModal />, "Report Settings", "Configure report generation availability.")}
          className="bg-linear-to-r from-[#2B87C2] to-[#73C14F] text-white hover:opacity-90 rounded-xl gap-2 border-0"
        >
          <Settings className="w-4 h-4" />
          Report Settings
        </Button>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        <AppTable 
          isLoading={isPending} 
          isFetching={isFetching}
          data={sortedReports}
          columns={columns}
          emptyMessage="No reports have been generated."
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
