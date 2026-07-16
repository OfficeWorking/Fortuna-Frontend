import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { closeModal } from "@/stores/modalStore";
import { useUpdateServiceMutation } from "@/hooks/mutations/serviceMutations";
import { setRefetchStaff } from "@/stores/userStore";

interface UpdateServiceModalProps {
    service: {
        id: string;
        serviceName: string;
    };
}

export function UpdateServiceModal({ service }: UpdateServiceModalProps) {
    const [name, setName] = useState(service.serviceName);

    const { updateServiceMutation } = useUpdateServiceMutation({
        onSuccess: (data) => {
            console.log("Service updated successfully", data);
            setRefetchStaff(true);
            closeModal();
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateServiceMutation.mutate({ id: service.id, serviceName: name });
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-8 space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-[#1E293B] mb-1">Update Service</h2>
                <p className="text-sm text-gray-500">Modify the service name.</p>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1E293B]">Service Name*</label>
                    <Input
                        placeholder="Enter Service Name"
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
                    disabled={updateServiceMutation.isPending || !name.trim()}
                >
                    {updateServiceMutation.isPending ? (
                        <></>
                    ) : (
                        "Save Changes"
                    )}
                </Button>
            </div>
        </form>
    );
}
