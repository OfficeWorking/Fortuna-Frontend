import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Layers, BriefcaseBusiness, History } from "lucide-react";
import type { SelectedService } from "@/stores/referralStore";
import { useMemo, useState } from "react";
import { ClientHistoryModal } from "../ClientHistoryModal";

interface ServiceSelectionStepProps {
    selectedClient: any;
    selectedDepartmentId: string;
    setSelectedDepartmentId: (id: string) => void;
    departments: any[];
    isDepartmentsLoading?: boolean;
    services: any[];
    toggleServiceSelection: (service: SelectedService) => void;
    removeServiceSelection: (serviceId: string) => void;
    selectedServices: SelectedService[];
}

export function AssignStaffStep({
    selectedClient,
    selectedDepartmentId,
    setSelectedDepartmentId,
    departments,
    isDepartmentsLoading,
    services,
    toggleServiceSelection,
    removeServiceSelection,
    selectedServices,
}: ServiceSelectionStepProps) {
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

    // Group selected services explicitly by department ID recursively natively mapping against the full state.
    const groupedSelectedServices = useMemo(() => {
        const groups: Record<string, { departmentName: string; services: SelectedService[] }> = {};
        selectedServices.forEach(srv => {
            if (!groups[srv.departmentId]) {
                groups[srv.departmentId] = { departmentName: srv.departmentName, services: [] };
            }
            groups[srv.departmentId].services.push(srv);
        });
        return groups;
    }, [selectedServices]);

    const activeDepartmentName = useMemo(() => {
        const activeDept = departments.find(d => d.id === selectedDepartmentId);
        return activeDept ? activeDept.departmentName : "";
    }, [departments, selectedDepartmentId]);

    return (
        <div className="space-y-8">
            <div className="p-6 border border-gray-100 rounded-3xl bg-gray-50/30">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-gray-700">Client Details</h4>
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setIsHistoryModalOpen(true)}
                        className="gap-2 text-[#2B87C2] border-[#2B87C2] hover:bg-[#2B87C2]/10"
                    >
                        <History size={16} /> View Client History
                    </Button>
                </div>
                <div className="grid grid-cols-[150px_1fr] gap-y-2 text-sm">
                    <span className="text-gray-500">Client's Name</span>
                    <span className="text-[#1E293B] font-semibold">: {selectedClient?.fullName}</span>
                    <span className="text-gray-500">Email</span>
                    <span className="text-[#1E293B] font-semibold">: {selectedClient?.email}</span>
                    <span className="text-gray-500">Phone</span>
                    <span className="text-[#1E293B] font-semibold">: {selectedClient?.phone}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                {/* Column 1: Department/Services Search */}
                <div className="space-y-6 bg-gray-50/20 p-6 rounded-3xl border border-gray-100 shadow-sm h-full w-full">
                    <h3 className="text-lg font-bold text-[#1E293B] flex items-center gap-2">
                        <BriefcaseBusiness size={18} className="text-[#2B87C2]" /> Choose Services
                    </h3>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Select Department</label>
                            <Select
                                onValueChange={(val) => setSelectedDepartmentId(val)}
                                value={selectedDepartmentId}
                            >
                                <SelectTrigger className="w-full h-12 bg-white border-gray-100 rounded-xl focus:ring-0 focus:ring-offset-0 focus:border-[#73C14F] transition-colors shadow-sm">
                                    <SelectValue placeholder="Select Department" />
                                </SelectTrigger>
                                <SelectContent position="popper" sideOffset={4} className="max-h-[250px] rounded-xl w-[var(--radix-select-trigger-width)] z-[9999]">
                                    {isDepartmentsLoading ? (
                                        <SelectItem value="loading" disabled>Loading departments...</SelectItem>
                                    ) : departments.filter((d: any) => d.departmentName !== "Admin").length === 0 ? (
                                        <SelectItem value="empty" disabled>Empty. Array: {JSON.stringify(departments)}</SelectItem>
                                    ) : (
                                        departments.filter((d: any) => d.departmentName !== "Admin").map((d: any) => (
                                            <SelectItem key={d.id} value={d.id}>{d.departmentName}</SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 pb-2">
                            <label className="text-sm font-bold text-gray-700">Available Services</label>
                            <div className="border border-gray-100 rounded-xl bg-white max-h-[300px] overflow-y-auto w-full flex flex-col custom-scrollbar shadow-inner">
                                {!selectedDepartmentId ? (
                                    <div className="p-8 text-center text-sm font-medium text-gray-400">Select a department above</div>
                                ) : services.length === 0 ? (
                                    <div className="p-8 text-center text-sm font-medium text-gray-400">No services found</div>
                                ) : (
                                    services.map((srv: any) => {
                                        const isSelected = selectedServices.some(s => s.serviceId === srv.id);
                                        return (
                                            <button
                                                key={srv.id}
                                                type="button"
                                                onClick={() => toggleServiceSelection({
                                                    serviceId: srv.id,
                                                    serviceName: srv.serviceName,
                                                    departmentId: selectedDepartmentId,
                                                    departmentName: activeDepartmentName,
                                                })}
                                                className={`py-3 px-4 w-full text-start text-sm border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors flex items-center justify-between font-medium ${isSelected ? "bg-[#73C14F]/5 text-[#73C14F] hover:bg-[#73C14F]/10" : "text-gray-700"}`}
                                            >
                                                {srv.serviceName}
                                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-[#73C14F] border-[#73C14F]' : 'border-gray-200 bg-white'}`}>
                                                    {isSelected && <X size={10} className="text-white" />}
                                                </div>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Column 2: Selected Entities Display */}
                <div className="space-y-6 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm h-full min-h-[400px]">
                    <h3 className="text-lg font-bold text-[#1E293B] flex items-center gap-2">
                        <Layers size={18} className="text-[#73C14F]" /> Selected Referrals ({selectedServices.length})
                    </h3>

                    {selectedServices.length === 0 ? (
                        <div className="w-full h-[300px] flex items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50">
                            <p className="text-sm font-medium text-gray-400">No services selected.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Object.values(groupedSelectedServices).map((group, idx) => (
                                <div key={idx} className="space-y-3">
                                    <h4 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center justify-between">
                                        {group.departmentName}
                                        <Badge variant="outline" className="bg-gray-50 text-gray-500 border-gray-200">
                                            {group.services.length} {group.services.length === 1 ? 'Service' : 'Services'}
                                        </Badge>
                                    </h4>
                                    <div className="grid grid-cols-1 gap-2">
                                        {group.services.map((srv) => (
                                            <div key={srv.serviceId} className="flex flex-row items-center justify-between p-3 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-xs transition-all">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-semibold text-[#2B87C2]">{srv.serviceName}</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeServiceSelection(srv.serviceId)}
                                                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-colors shadow-none"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <ClientHistoryModal 
                isOpen={isHistoryModalOpen} 
                onClose={() => setIsHistoryModalOpen(false)} 
                clientEmail={selectedClient?.email} 
                clientName={selectedClient?.fullName} 
            />
        </div>
    );
}
