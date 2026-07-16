import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { closeModal } from "@/stores/modalStore";
import { useCreateDepartmentMutation } from "@/hooks/mutations/departmentMutations";
import { setRefetchStaff } from "@/stores/userStore";

export function CreateDepartmentModal() {
    const [name, setName] = useState("");
    const [serviceName, setServiceName] = useState("");
    const [services, setServices] = useState<string[]>([]);

    const { createDepartmentMutation } = useCreateDepartmentMutation({
        onSuccess: (data) => {
            console.log("Department created successfully", data);
            setRefetchStaff(true);
            closeModal();
        }
    });

    const handleAddService = () => {
        if (serviceName.trim()) {
            setServices([...services, serviceName.trim()]);
            setServiceName("");
        }
    };

    const handleRemoveService = (index: number) => {
        setServices(services.filter((_, i) => i !== index));
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddService();
        }
    };

    const handleSubmit = () => {
        if (!name.trim()) return;
        createDepartmentMutation.mutate({ depName: name, services });
    };

    return (
        <div className="bg-white p-8 space-y-6">
            {/* <div>
                <h2 className="text-2xl font-bold text-[#1E293B] mb-1">Create Department</h2>
                <p className="text-sm text-gray-500">Add a new department and its associated services.</p>
            </div> */}

            <div className="space-y-6">
                {/* Department Name */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1E293B]">Department Name*</label>
                    <Input
                        placeholder="Enter Department Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                    />
                </div>

                {/* Add Services Section */}
                <div className="space-y-3">
                    <label className="text-sm font-bold text-[#1E293B]">Add Services</label>
                    <div className="flex gap-2">
                        <Input
                            placeholder="Service Name"
                            value={serviceName}
                            onChange={(e) => setServiceName(e.target.value)}
                            onKeyDown={handleKeyPress}
                            className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                        />
                        <Button
                            onClick={handleAddService}
                            type="button"
                            className="h-12 w-12 rounded-xl bg-gray-50 hover:bg-gray-100 text-[#2B87C2] border border-gray-100 shadow-none"
                        >
                            <Plus className="w-5 h-5" />
                        </Button>
                    </div>

                    {/* Services List (Tags) */}
                    {services.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                            {services.map((service, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2 bg-[#2B87C2]/5 text-[#2B87C2] px-3 py-1.5 rounded-lg border border-[#2B87C2]/10 group transition-all hover:bg-[#2B87C2]/10"
                                >
                                    <span className="text-sm font-medium">{service}</span>
                                    <button
                                        onClick={() => handleRemoveService(index)}
                                        className="hover:text-red-500 transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-50">
                <Button
                    variant="ghost"
                    onClick={closeModal}
                    className="h-12 px-8 rounded-xl text-gray-600 font-bold hover:bg-gray-50 border border-gray-100"
                >
                    Cancel
                </Button>
                <Button
                    className="h-12 px-8 bg-linear-to-r from-[#2B87C2] to-[#73C14F] text-white hover:opacity-90 font-bold rounded-xl shadow-md border-none min-w-[120px]"
                    onClick={handleSubmit}
                    disabled={createDepartmentMutation.isPending || !name.trim()}
                >
                    {createDepartmentMutation.isPending ? (
                        <></>
                    ) : (
                        "Submit"
                    )}
                </Button>
            </div>
        </div>
    );
}
