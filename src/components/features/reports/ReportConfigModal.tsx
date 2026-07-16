import { useState } from "react";
import { useGetReportConfigsQuery } from "@/hooks/queries/useReportQueries";
import { useUpdateReportConfigMutation } from "@/hooks/mutations/useReportMutations";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { closeModal } from "@/stores/modalStore";
import { CustomSpinner } from "@/components/shared/CustomSpinner";

export function ReportConfigModal() {
  const { data: configs, isPending } = useGetReportConfigsQuery();
  const updateMutation = useUpdateReportConfigMutation();
  const [departmentId] = useState("general"); // Simplified for now
  
  const tables = ["Staff", "Client", "Referral", "Ticket", "Department", "HubspotDeal", "ActivityLog"];

  const handleToggle = (tableName: string, currentStatus: boolean) => {
    updateMutation.mutate({
      departmentId,
      tableName,
      isReportingEnabled: !currentStatus
    });
  };

  const isEnabled = (tableName: string) => {
    if (!configs) return true;
    const conf = configs.find(c => c.tableName === tableName);
    return conf ? conf.isReportingEnabled : true;
  };

  return (
    <div className="space-y-6 p-6 pt-2">
      {isPending ? (
        <div className="flex justify-center my-4">
          <div className="flex-1 flex items-center justify-center p-8"><CustomSpinner /></div>
        </div>
      ) : (
        <div className="space-y-4">
          {tables.map(table => (
            <div key={table} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
              <span className="font-medium text-gray-700">{table} Data</span>
              <Switch 
                checked={isEnabled(table)} 
                onCheckedChange={() => handleToggle(table, isEnabled(table))} 
                className="data-[state=checked]:bg-[#73C14F]"
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end pt-4">
        <Button onClick={closeModal} className="bg-linear-to-r from-[#2B87C2] to-[#73C14F] text-white border-0 px-6">
          Done
        </Button>
      </div>
    </div>
  );
}
