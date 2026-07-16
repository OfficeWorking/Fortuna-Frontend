import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { closeModal } from "@/stores/modalStore";
import { useGenerateReportMutation } from "@/hooks/mutations/useReportMutations";

interface GenerateReportModalProps {
  tableName: string;
  data: any[];
  columns: { header: string; accessorKey?: string; exportValue?: (item: any) => string }[];
}

export function GenerateReportModal({ tableName, data, columns }: GenerateReportModalProps) {
  const [reportName, setReportName] = useState("");
  const [format, setFormat] = useState<"csv" | "pdf" | "html">("pdf");
  const [selectedHeaders, setSelectedHeaders] = useState<string[]>([]);

  const generateReportMutation = useGenerateReportMutation();

  const handleFormatChange = (newFormat: "csv" | "pdf" | "html") => {
    setFormat(newFormat);
    if (newFormat === "pdf") {
      setSelectedHeaders([]);
    } else {
      setSelectedHeaders(columns.map((c) => c.header));
    }
  };

  const handleSelectAll = () => {
    setSelectedHeaders(columns.map((c) => c.header));
  };

  const handleDeselectAll = () => {
    setSelectedHeaders([]);
  };

  const isPdfTooMany = format === "pdf" && selectedHeaders.length > 7;

  const handleGenerate = () => {
    if (!reportName || selectedHeaders.length === 0 || isPdfTooMany) {
      return;
    }

    // Filter columns based on user selection
    const activeCols = columns.filter((c) => selectedHeaders.includes(c.header));
    const headers = activeCols.map((c) => c.header);

    // Map data to match header keys
    const mappedData = data.map((item) => {
      let row: any = {};
      activeCols.forEach((col) => {
        row[col.header] = col.exportValue
          ? col.exportValue(item)
          : col.accessorKey
          ? item[col.accessorKey]
          : "";
      });
      return row;
    });

    generateReportMutation.mutate(
      {
        reportName,
        tableName,
        data: mappedData,
        fields: headers,
        format,
      },
      {
        onSuccess: async (response: any) => {
          if (response?.data?.fileUrl) {
            const fileUrl = response.data.fileUrl;
            try {
              const res = await fetch(fileUrl);
              const blob = await res.blob();
              const blobUrl = window.URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = blobUrl;
              link.download = `${reportName.replace(/\s+/g, "_")}_${new Date().getTime()}.${format}`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.URL.revokeObjectURL(blobUrl);
            } catch (error) {
              // Fallback if CORS prevents blob fetch
              window.open(fileUrl, "_blank");
            }
          }
          closeModal();
        },
      }
    );
  };

  return (
    <div className="space-y-6 p-6 pt-4">
      <div>
        <label className="text-sm font-semibold text-gray-700">Report Name</label>
        <Input
          placeholder="E.g. Q1 Sales Report"
          value={reportName}
          onChange={(e) => setReportName(e.target.value)}
          className="mt-2 h-10 border-gray-200"
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-gray-700">Format</label>
        <div className="flex gap-6 mt-3">
          {["csv", "pdf", "html"].map((f) => (
            <label key={f} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="format"
                value={f}
                checked={format === f}
                onChange={() => handleFormatChange(f as any)}
                className="w-4 h-4 text-[#2B87C2] border-gray-300 focus:ring-[#2B87C2]"
              />
              <span className="uppercase text-sm font-medium text-gray-700">{f}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2">
          <label className="text-sm font-semibold text-gray-700">Select Columns</label>
          <div className="flex gap-3 text-xs font-semibold text-[#2B87C2]">
            <button
              type="button"
              onClick={handleSelectAll}
              className="hover:underline cursor-pointer"
            >
              Select All
            </button>
            <span className="text-gray-300">|</span>
            <button
              type="button"
              onClick={handleDeselectAll}
              className="hover:underline cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto p-1 custom-scrollbar">
          {columns.map((col) => {
            const isChecked = selectedHeaders.includes(col.header);
            return (
              <label
                key={col.header}
                className="flex items-center gap-3 p-2 rounded-lg border border-gray-50 hover:bg-gray-50/50 cursor-pointer transition-colors"
              >
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedHeaders((prev) => [...prev, col.header]);
                    } else {
                      setSelectedHeaders((prev) => prev.filter((h) => h !== col.header));
                    }
                  }}
                />
                <span className="text-xs font-medium text-gray-700 select-none">
                  {col.header}
                </span>
              </label>
            );
          })}
        </div>
        {selectedHeaders.length === 0 && (
          <p className="text-xs text-red-500 font-medium animate-pulse">
            * Please select at least one column to export.
          </p>
        )}
        {isPdfTooMany && (
          <p className="text-xs text-red-500 font-medium animate-pulse">
            * PDF format supports a maximum of 7 columns to ensure proper layout. Please deselect {selectedHeaders.length - 7} column(s).
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <Button
          variant="outline"
          onClick={closeModal}
          disabled={generateReportMutation.isPending}
          className="h-10 border-gray-200"
        >
          Cancel
        </Button>
        <Button
          onClick={handleGenerate}
          disabled={
            !reportName || selectedHeaders.length === 0 || isPdfTooMany || generateReportMutation.isPending
          }
          className="bg-linear-to-r from-[#2B87C2] to-[#73C14F] text-white h-10 px-5 font-semibold"
        >
          {generateReportMutation.isPending ? "Generating..." : "Generate"}
        </Button>
      </div>
    </div>
  );
}
