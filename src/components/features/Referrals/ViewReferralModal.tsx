import { Button } from "@/components/ui/button";
import { closeModal } from "@/stores/modalStore";
import { useState } from "react";
import { useAuthStore } from "@/stores/auth";
import { useUpdateReferralStatus } from "@/hooks/api/useReferralQueries";
import { toast } from "sonner";
import { referralStatuses } from "@/constants/referralStatuses";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetAllStaffQuery } from "@/hooks/queries/userQueries";

export function ViewReferralModal({ referral }: { referral: any }) {
    const { currentUser } = useAuthStore();

    const rawRole = (currentUser as any)?.role || currentUser?.userRole;
    const isSuperAdmin = rawRole === "SUPER_ADMIN";

    const [status, setStatus] = useState(referral.status);
    const [notes, setNotes] = useState(referral.notes || "");
    const [assigneeId, setAssigneeId] = useState<string>(referral.assignedToId || "UNASSIGNED");

    const { data: staffData } = useGetAllStaffQuery({ limit: 1000 });
    const allStaff = staffData?.data?.staffs || [];

    const myStaffRecord = allStaff.find((staff: any) => staff.id === currentUser?.userId);
    const myDepartmentNames = myStaffRecord?.departments?.map((d: any) => d.departmentName) || [];
    const isTargetDeptDH = Boolean(myStaffRecord?.isDepartmentHead) && myDepartmentNames.some(
        (name: string) => name.toLowerCase() === referral.departmentName?.toLowerCase()
      );

    const isAssignee = Boolean(referral.assignedToId) && referral.assignedToId === currentUser?.userId;

    // Anyone who creates a referral cannot do anything to the referral once created,
    // unless they are the target department DH, assignee, or a Super Admin.
    const canEditNotesStatus = isSuperAdmin || isTargetDeptDH || isAssignee;
    const canAssign = isSuperAdmin || isTargetDeptDH;

    // Filter assigning choices to strictly match the referral's intended department intelligently smoothly
    const selectableStaff = rawRole === "SUPER_ADMIN"
        ? allStaff
        : allStaff.filter((staff: any) => {
            const staffDepts = staff.departments?.map((d: any) => d.departmentName) || [];
            return staffDepts.includes(referral.departmentName);
        });

    const targetDH = allStaff.find((staff: any) =>
        staff.isDepartmentHead === true &&
        (staff.departments?.map((d: any) => d.departmentName) || []).includes(referral.departmentName)
    );

    const updateMutation = useUpdateReferralStatus();

    const handleSave = () => {
        if (!canEditNotesStatus) {
            closeModal();
            return;
        }

        const payload: any = {
            referralId: referral.id,
            status,
            notes,
        };

        if (canAssign && assigneeId !== (referral.assignedToId || "UNASSIGNED")) {
            payload.assigneeId = assigneeId === "UNASSIGNED" ? null : assigneeId;
        }

        updateMutation.mutate(payload, {
            onSuccess: () => {
                toast.success("Referral updated successfully");
                closeModal();
            },
            onError: (err: any) => {
                console.error("Failed to update referral", err);
                toast.error("Failed to update referral");
            }
        });
    };

    return (
        <div className="bg-white px-8 pb-8 pt-0 h-full flex flex-col justify-start relative">
            <div className="absolute right-8 -top-[52px]">
                {referral.assignedToId ? (
                    <span className="px-4 py-1.5 bg-green-50 text-green-700 font-bold text-xs rounded-full uppercase tracking-widest border border-green-200 shadow-sm">
                        Assigned
                    </span>
                ) : (
                    <span className="px-4 py-1.5 bg-orange-50 text-orange-600 font-bold text-xs rounded-full uppercase tracking-widest border border-orange-200 shadow-sm">
                        Pending
                    </span>
                )}
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">


                <div className="space-y-4">
                    <h4 className="font-bold text-gray-700">Client Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm p-5 border border-gray-100 rounded-3xl bg-gray-50/30">
                        <div>
                            <p className="text-gray-500 font-bold">Name</p>
                            <p className="font-semibold text-[#2B87C2]">{referral.clientName}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 font-bold">Email</p>
                            <p className="font-semibold text-[#2B87C2]">{referral.clientEmail || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 font-bold">Phone</p>
                            <p className="font-semibold text-[#2B87C2]">{referral.clientPhone || "N/A"}</p>
                        </div>
                    </div>
                </div>

                {/* Referrer & Handling Details */}
                <div className="space-y-4">
                    <h4 className="font-bold text-gray-700">Referral Context</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm p-5 border border-gray-100 rounded-3xl bg-gray-50/30">
                        <div>
                            <p className="text-gray-500 font-bold">Created By</p>
                            <p className="font-semibold text-[#2B87C2]">{referral.createdByName}</p>
                            <p className="text-xs text-gray-400">{referral.createdByEmail}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 font-bold">Target Department & Service</p>
                            <p className="font-semibold text-[#2B87C2]">{referral.departmentName}</p>
                            <p className="text-xs text-gray-400">{referral.serviceName}</p>

                            {targetDH && (
                                <div className="mt-2 border-t border-gray-100 pt-2">
                                    <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Department Head</p>
                                    <p className="text-xs font-semibold text-gray-700">{targetDH.fullName}</p>
                                    <p className="text-[11px] text-gray-400">{targetDH.email}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Background Summary */}
                <div className="space-y-2">
                    <h4 className="font-bold text-gray-700">Background Summary</h4>
                    <div className="w-full min-h-[80px] p-4 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-700 whitespace-pre-wrap">
                        {referral.backgroundSummary || "No background summary provided."}
                    </div>
                </div>

                {/* Editable Fields for Authorized Users */}
                <div className="space-y-4 pt-4 border-t border-gray-100">
                    <h4 className="font-bold text-gray-700">Management</h4>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Status */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-600">Status</label>
                            {canEditNotesStatus ? (
                                <Select value={status} onValueChange={setStatus}>
                                    <SelectTrigger className="w-full h-11 border-gray-200 rounded-xl">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.values(referralStatuses).map((s) => (
                                            <SelectItem key={s} value={s}>{s}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <div className="h-11 px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 flex items-center text-sm">
                                    {status}
                                </div>
                            )}
                        </div>

                        {/* Assignee */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-600">Assigned To</label>
                            {canAssign ? (
                                <Select value={assigneeId} onValueChange={setAssigneeId}>
                                    <SelectTrigger className="w-full h-11 border-gray-200 rounded-xl">
                                        <SelectValue placeholder="Select Assignee (Unassigned)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="UNASSIGNED">Unassigned</SelectItem>
                                        {selectableStaff.map((staff: any) => (
                                            <SelectItem key={staff.id} value={staff.id}>
                                                {staff.fullName} ({staff.email})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <div className="h-11 px-3 py-2 border border-gray-200 rounded-xl bg-gray-50 flex items-center text-sm">
                                    {allStaff.find((s: any) => s.id === referral.assignedToId)?.fullName || "Unassigned"}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-600">Notes & Comments</label>
                        {canEditNotesStatus ? (
                            <textarea
                                className="w-full min-h-[100px] p-3 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#2B87C2]/50 transition-shadow resize-y"
                                placeholder="Add any operational notes here..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            />
                        ) : (
                            <div className="w-full min-h-[100px] p-4 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-700 whitespace-pre-wrap">
                                {notes || "No notes."}
                            </div>
                        )}
                    </div>
                </div>

            </div>

            <div className="flex items-center justify-end gap-4 pt-4 mt-auto border-t border-gray-100">
                <Button
                    variant="ghost"
                    className="text-gray-500 h-11 px-8 font-bold hover:bg-gray-50 bg-white border border-gray-100 rounded-xl"
                    onClick={closeModal}
                >
                    {canEditNotesStatus ? "Cancel" : "Close"}
                </Button>
                {canEditNotesStatus && (
                    <Button
                        className="bg-[#2B87C2] hover:bg-[#236da1] text-white px-8 h-11 rounded-xl font-bold shadow-md shadow-[#2B87C2]/20"
                        onClick={handleSave}
                        disabled={updateMutation.isPending}
                    >
                        {updateMutation.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                )}
            </div>
        </div>
    );
}
