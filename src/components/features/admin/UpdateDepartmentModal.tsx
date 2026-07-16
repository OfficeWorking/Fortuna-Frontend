import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { closeModal } from "@/stores/modalStore";
import { useUpdateDepartmentMutation } from "@/hooks/mutations/departmentMutations";
import { setRefetchStaff } from "@/stores/userStore";

interface UpdateDepartmentModalProps {
    dept: {
        id: string;
        departmentName: string;
    };
}

export function UpdateDepartmentModal({ dept }: UpdateDepartmentModalProps) {
    const [name, setName] = useState(dept.departmentName);

    const { updateDepartmentMutation } = useUpdateDepartmentMutation({
        onSuccess: (data) => {
            console.log("Department updated successfully", data);
            setRefetchStaff(true); // Re-use this flag for global refresh or implement specific one
            closeModal();
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateDepartmentMutation.mutate({ id: dept.id, departmentName: name });
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-8 space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-[#1E293B] mb-1">Update Department</h2>
                <p className="text-sm text-gray-500">Modify the department name.</p>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1E293B]">Department Name*</label>
                    <Input
                        placeholder="Enter Department Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                        required
                    />
                </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-50">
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
                    disabled={updateDepartmentMutation.isPending || !name.trim()}
                >
                    {updateDepartmentMutation.isPending ? (
                        <></>
                    ) : (
                        "Save Changes"
                    )}
                </Button>
            </div>
        </form>
    );
}
