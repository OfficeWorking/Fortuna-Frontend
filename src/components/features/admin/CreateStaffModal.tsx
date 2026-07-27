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
import { useCreateUserMutation } from "@/hooks/mutations/userMutations";
import { setRefetchStaff } from "@/stores/userStore";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth";
import { roles } from "@/constants/authConstants";
import { checkEmailExists } from "@/api/userAPI";

export function CreateStaffModal() {


    const { userRole, currentUser } = useAuthStore();
    const effectiveRole = currentUser?.userRole || userRole;

    // Form State
    const [selectedDeptId, setSelectedDeptId] = useState<string>("");
    const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
    const [selectedRole, setSelectedRole] = useState<"STAFF" | "ADMIN">("STAFF");
    const [isDepartmentHead, setIsDepartmentHead] = useState<boolean>(false);
    // "Can view all clients" (All Clients tab + full referral search).
    const [canReferAnyClient, setCanReferAnyClient] = useState<boolean>(false);
    // DH-only: may this head grant client access to their own team members.
    const [canGrantTeamClientAccess, setCanGrantTeamClientAccess] = useState<boolean>(false);
    const [formData, setFormData] = useState({
        fullName: "",
        phone: "",
        email: "",
        designation: ""
    });

    // Validation State
    const [isValidatingEmail, setIsValidatingEmail] = useState(false);
    const [emailValidationState, setEmailValidationState] = useState<'new' | 'exists' | null>(null);

    const handleEmailBlur = async () => {
        const email = formData.email.trim();
        if (!email) {
            setEmailValidationState(null);
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setEmailValidationState(null);
            return;
        }

        setIsValidatingEmail(true);
        try {
            const res = await checkEmailExists(email);
            if (res?.data?.exists) {
                setEmailValidationState('exists');
            } else {
                setEmailValidationState('new');
            }
        } catch (err) {
            console.error("Failed to check email:", err);
            setEmailValidationState(null);
        } finally {
            setIsValidatingEmail(false);
        }
    };

    // Queries
    const { data: deptResponse, isLoading: isDeptsLoading } = useGetAllDepartmentsQuery({ limit: 100, page: 1 } as any);
    const { data: servicesResponse, isLoading: isServicesLoading } = useGetServicesByDepartmentIdQuery(selectedDeptId);

    const departments = useMemo(() => deptResponse?.data?.depts || [], [deptResponse]);
    const services = useMemo(() => servicesResponse?.data?.services || [], [servicesResponse]);


    const { createUserMutation } = useCreateUserMutation({
        onSuccess: (data) => {
            console.log("Staff created successfully", data);
            toast.success("Staff created successfully");
            setRefetchStaff(true);
            closeModal();
        }
    });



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
            userData: {
                ...formData,
                email: formData.email.toLowerCase().trim(),
                phone: formData.phone.trim() || null,
                designation: formData.designation.trim() || null,
                departmentIds: [selectedDeptId],
                serviceIds: selectedServiceIds,
                role: selectedRole,
                isDepartmentHead: isDepartmentHead,
                canReferAnyClient: canReferAnyClient,
                // Only a department head can hold the team-grant capability.
                canGrantTeamClientAccess: isDepartmentHead ? canGrantTeamClientAccess : false,
            }
        };

        createUserMutation.mutate(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white flex flex-col min-h-0 flex-1 max-h-[85vh]">
          {/* Scrollable field area — keeps the footer (Submit) always visible. */}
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

                {/* Role Selection */}
                {effectiveRole === roles.SUPER_ADMIN && (
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Select Role*</label>
                        <Select value={selectedRole} onValueChange={(val: "STAFF" | "ADMIN") => setSelectedRole(val)}>
                            <SelectTrigger className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus:ring-1 focus:ring-[#73C14F]">
                                <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-gray-100">
                                <SelectItem value="STAFF">Staff</SelectItem>
                                <SelectItem value="ADMIN">Admin</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}

                {/* Additional Access Role Traits */}
                <div className="flex items-center gap-3 pt-2">
                    <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDepartmentHead}
                        onClick={() => setIsDepartmentHead(!isDepartmentHead)}
                        className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${isDepartmentHead ? 'bg-[#73C14F] border-[#73C14F]' : 'border-gray-300 hover:border-gray-400'}`}
                    >
                        {isDepartmentHead && <Check size={16} className="text-white" />}
                    </button>
                    <div>
                        <p className="text-sm font-bold text-[#1E293B]">Departmental Head Assignment</p>
                        <p className="text-xs text-gray-500">Checking this will make current staff member being created as Departmental Head</p>
                    </div>
                </div>

                {/* Client-access options — shown only for department heads. */}
                {isDepartmentHead && (
                    <div className="flex flex-col gap-3 pl-9">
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

                {/* Input Fields */}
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Email*</label>
                        <Input
                            type="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={(e) => {
                                setFormData({ ...formData, email: e.target.value });
                                setEmailValidationState(null);
                            }}
                            onBlur={handleEmailBlur}
                            className={`h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 ${
                                emailValidationState === 'exists'
                                    ? "border-red-400 focus-visible:ring-red-400"
                                    : emailValidationState === 'new'
                                        ? "border-[#73C14F] focus-visible:ring-[#73C14F]"
                                        : "focus-visible:ring-[#73C14F]"
                            }`}
                            required
                        />
                        {isValidatingEmail && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 pl-1">
                                <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                                <span>Checking email...</span>
                            </div>
                        )}
                        {!isValidatingEmail && emailValidationState === 'exists' && (
                            <p className="text-xs text-red-700 font-bold pl-1">
                                Account exists already
                            </p>
                        )}
                        {!isValidatingEmail && emailValidationState === 'new' && (
                            <p className="text-xs text-[#73C14F] font-bold pl-1 flex items-center gap-1">
                                <span className="text-emerald-600">new email</span>
                            </p>
                        )}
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

          </div>

            {/* Fixed footer — always visible without shrinking the window. */}
            <div className="flex items-center justify-end gap-3 px-8 py-4 border-t border-gray-100 bg-white">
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
                    disabled={
                        !selectedDeptId ||
                        selectedServiceIds.length === 0 ||
                        createUserMutation.isPending ||
                        isValidatingEmail ||
                        emailValidationState === 'exists'
                    }
                >
                    {createUserMutation.isPending ? (
                        <></>
                    ) : (
                        "Submit"
                    )}
                </Button>
            </div>
        </form>
    );
}
