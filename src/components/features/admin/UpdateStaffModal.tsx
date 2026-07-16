import React, { useState, useMemo } from "react";
import { X } from "lucide-react";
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
            role: staff.role
        };

        updateUserMutation.mutate(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-8 space-y-6">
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

            <div className="flex items-center justify-between pt-6 border-t border-gray-50">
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
