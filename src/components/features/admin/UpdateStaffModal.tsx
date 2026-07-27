import React, { useState, useMemo } from "react";
import { X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { closeModal } from "@/stores/modalStore";
import { Badge } from "@/components/ui/badge";
import { useGetAllDepartmentsQuery } from "@/hooks/queries/departmentQueries";
import { useGetServicesByDepartmentIdQuery } from "@/hooks/queries/serviceQueries";
import { useUpdateUserMutation, useSetUserStatusMutation } from "@/hooks/mutations/userMutations";
import { setRefetchStaff } from "@/stores/userStore";
import { useAuthStore } from "@/stores/auth";
import { roles } from "@/constants/authConstants";

interface UpdateStaffModalProps {
    staff: {
        id: string;
        fullName: string;
        email: string;
        departments?: { departmentId: string; departmentName: string }[];
        services?: { serviceId: string; serviceName: string }[];
        role: string;
        userStatus?: string;
        phone?: string | null;
        designation?: string | null;
        isDepartmentHead?: boolean;
        canReferAnyClient?: boolean;
        canGrantTeamClientAccess?: boolean;
    };
}

export function UpdateStaffModal({ staff }: UpdateStaffModalProps) {
    // Form State
    const [selectedDeptId, setSelectedDeptId] = useState<string>(
        staff.departments?.[0]?.departmentId || ""
    );
    const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
        staff.services?.map(s => s.serviceId) || []
    );
    const [formData, setFormData] = useState({
        fullName: staff.fullName,
        phone: staff.phone || "",
        email: staff.email,
        designation: staff.designation || ""
    });
    // Client-access flags — initialised from the staff record so saving reflects,
    // not clobbers, the current values.
    const [canReferAnyClient, setCanReferAnyClient] = useState<boolean>(!!staff.canReferAnyClient);
    const [canGrantTeamClientAccess, setCanGrantTeamClientAccess] = useState<boolean>(!!staff.canGrantTeamClientAccess);

    // Queries
    const { data: deptResponse, isLoading: isDeptsLoading } = useGetAllDepartmentsQuery({ limit: 100, page: 1 } as any);
    const { data: servicesResponse, isLoading: isServicesLoading } = useGetServicesByDepartmentIdQuery(selectedDeptId);

    const departments = useMemo(() => deptResponse?.data?.depts || [], [deptResponse]);
    const services = useMemo(() => servicesResponse?.data?.services || [], [servicesResponse]);

    const { updateUserMutation } = useUpdateUserMutation({
        onSuccess: (data) => {
            console.log("Staff updated successfully", data);
            setRefetchStaff(true);
            closeModal();
        }
    });

    const { userRole, currentUser } = useAuthStore();
    const effectiveRole = currentUser?.userRole || userRole;
    
    const { setUserStatusMutation } = useSetUserStatusMutation({
        onSuccess: () => {
            console.log("Status updated successfully");
            setRefetchStaff(true);
            closeModal();
        }
    });

    const isDeactivated = staff.userStatus === "INACTIVE";
    const canManageStatus = effectiveRole === roles.SUPER_ADMIN || (effectiveRole === roles.ADMIN && staff.role !== roles.SUPER_ADMIN && staff.role !== roles.ADMIN);

    const handleStatusToggle = () => {
        if (!canManageStatus) return;
        setUserStatusMutation.mutate({
            userId: staff.id,
            status: isDeactivated ? "ACTIVE" : "INACTIVE"
        });
    };

    const toggleService = (serviceId: string) => {
        if (selectedServiceIds.includes(serviceId)) {
            setSelectedServiceIds(selectedServiceIds.filter(id => id !== serviceId));
        } else {
            setSelectedServiceIds([...selectedServiceIds, serviceId]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const payload = {
            id: staff.id,
            fullName: formData.fullName,
            email: formData.email.toLowerCase().trim(),
            phone: formData.phone.trim() || null,
            designation: formData.designation.trim() || null,
            departmentIds: [selectedDeptId],
            serviceIds: selectedServiceIds,
            role: staff.role,
            isDepartmentHead: staff.isDepartmentHead,
            canReferAnyClient: canReferAnyClient,
            canGrantTeamClientAccess: staff.isDepartmentHead ? canGrantTeamClientAccess : false,
        };

        updateUserMutation.mutate(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white flex flex-col min-h-0 flex-1 max-h-[85vh]">
          {/* Scrollable field area — keeps the footer (Save) always visible. */}
          <div className="flex-1 overflow-y-auto min-h-0 p-8 pt-2 space-y-6">
            <div className="space-y-4">
                {/* Department Selection */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1E293B]">Select Department*</label>
                    <Select
                        value={selectedDeptId}
                        onValueChange={(val) => {
                            setSelectedDeptId(val);
                            setSelectedServiceIds([]);
                        }}
                    >
                        <SelectTrigger className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus:ring-1 focus:ring-[#73C14F]">
                            <SelectValue placeholder={isDeptsLoading ? "Loading departments..." : "Select a department"} />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-gray-100">
                            {departments.map((dept: any) => (
                                <SelectItem key={dept.id} value={dept.id}>
                                    {dept.departmentName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Services Selection */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1E293B]">Select Services*</label>
                    <Select onValueChange={toggleService}>
                        <SelectTrigger className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus:ring-1 focus:ring-[#73C14F]">
                            <SelectValue placeholder={
                                !selectedDeptId
                                    ? "Select department first"
                                    : isServicesLoading
                                        ? "Loading services..."
                                        : "Add services"
                            } />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-gray-100">
                            {services.map((service: any) => (
                                <SelectItem key={service.id} value={service.id}>
                                    <div className="flex items-center justify-between w-full gap-2">
                                        <span>{service.serviceName}</span>
                                        {selectedServiceIds.includes(service.id) && <div className="w-1.5 h-1.5 rounded-full bg-[#73C14F]" />}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Service Tags */}
                    {selectedServiceIds.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                            {selectedServiceIds.map((serviceId) => {
                                const service = services.find((s: any) => s.id === serviceId);
                                if (!service) return null;
                                return (
                                    <Badge
                                        key={serviceId}
                                        variant="secondary"
                                        className="bg-[#2B87C2]/5 text-[#2B87C2] px-3 py-1.5 rounded-lg border border-[#2B87C2]/10 flex items-center gap-1.5 hover:bg-[#2B87C2]/10"
                                    >
                                        {service.serviceName}
                                        <button type="button" onClick={() => toggleService(serviceId)} className="hover:text-red-500">
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </Badge>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Input Fields Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Full Name*</label>
                        <Input
                            placeholder="Full Name"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Contact</label>
                        <Input
                            placeholder="Contact Number"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                        />
                    </div>
                </div>

                {/* Input Fields Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Email*</label>
                        <Input
                            type="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Designation</label>
                        <Input
                            placeholder="Designation (e.g. Manager)"
                            value={formData.designation}
                            onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                            className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                        />
                    </div>
                </div>
            </div>

            {/* Client-access options — shown only for department heads. */}
            {staff.isDepartmentHead && (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            role="checkbox"
                            aria-checked={canReferAnyClient}
                            onClick={() => setCanReferAnyClient(!canReferAnyClient)}
                            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${canReferAnyClient ? 'bg-[#73C14F] border-[#73C14F]' : 'border-gray-300 hover:border-gray-400'}`}
                        >
                            {canReferAnyClient && <Check size={16} className="text-white" />}
                        </button>
                        <div>
                            <p className="text-sm font-bold text-[#1E293B]">Can view all clients</p>
                            <p className="text-xs text-gray-500">Sees the All Clients tab and can search every client when raising a referral</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            role="checkbox"
                            aria-checked={canGrantTeamClientAccess}
                            onClick={() => setCanGrantTeamClientAccess(!canGrantTeamClientAccess)}
                            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${canGrantTeamClientAccess ? 'bg-[#73C14F] border-[#73C14F]' : 'border-gray-300 hover:border-gray-400'}`}
                        >
                            {canGrantTeamClientAccess && <Check size={16} className="text-white" />}
                        </button>
                        <div>
                            <p className="text-sm font-bold text-[#1E293B]">Can enable team to view all clients</p>
                            <p className="text-xs text-gray-500">Lets this head grant individual team members access to view all clients</p>
                        </div>
                    </div>
                </div>
            )}
          </div>

            {/* Fixed footer — always visible without shrinking the window. */}
            <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100 bg-white">
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        onClick={handleStatusToggle}
                        disabled={!canManageStatus || setUserStatusMutation.isPending}
                        variant="outline"
                        className={`h-12 px-6 rounded-xl font-bold ${
                            isDeactivated 
                                ? "text-green-600 border-green-200 hover:bg-green-50" 
                                : "text-red-600 border-red-200 hover:bg-red-50"
                        }`}
                        title={!canManageStatus ? "Only Super Admin can deactivate Admins" : ""}
                    >
                        {setUserStatusMutation.isPending ? (
                            <></>
                        ) : isDeactivated ? (
                            "Reactivate Staff"
                        ) : (
                            "Deactivate Staff"
                        )}
                    </Button>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        type="button"
                        onClick={closeModal}
                        className="h-12 px-8 rounded-xl text-gray-600 font-bold hover:bg-gray-50 border border-gray-100"
                    >
                        Cancel
                    </Button>
                <Button
                    type="submit"
                    className="h-12 px-8 bg-linear-to-r from-[#2B87C2] to-[#73C14F] text-white hover:opacity-90 font-bold rounded-xl shadow-md border-none min-w-[120px]"
                    disabled={!selectedDeptId || selectedServiceIds.length === 0 || updateUserMutation.isPending}
                >
                    {updateUserMutation.isPending ? (
                        <></>
                    ) : (
                        "Save Changes"
                    )}
                </Button>
                </div>
            </div>
        </form>
    );
}
