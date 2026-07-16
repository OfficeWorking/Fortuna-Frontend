import { useState } from "react";
import { useReferralStore, type SelectedService } from "@/stores/referralStore";
import { ClientHistoryModal } from "../ClientHistoryModal";
import { Button } from "@/components/ui/button";
import { History, Pencil, Check } from "lucide-react";

interface ReviewStepProps {
    selectedClient: any;
    selectedServices: SelectedService[];
    currentUser: any;
}

export function ReviewStep({
    selectedClient,
    selectedServices,
    currentUser,
}: ReviewStepProps) {
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const backgroundSummary = useReferralStore((state) => state.backgroundSummary);
    const [isEditingSummary, setIsEditingSummary] = useState(false);
    const [editedSummary, setEditedSummary] = useState(backgroundSummary);

    return (
        <div className="space-y-8">
            <h3 className="text-lg font-bold text-[#1E293B]">Review & Creation</h3>
            <div className="space-y-4">
                <div className="flex justify-between items-center">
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

                <div className="grid grid-cols-2 gap-4 text-sm p-6 border border-gray-100 rounded-3xl bg-gray-50/30 ">
                    <div>
                        <p className="text-gray-500 font-bold">Name</p>
                        <p className="font-semibold text-[#2B87C2]">{selectedClient?.fullName}</p>
                    </div>
                    <div>
                        <p className="text-gray-500 font-bold">Email</p>
                        <p className="font-semibold text-[#2B87C2]">{selectedClient?.email}</p>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <h4 className="font-bold text-gray-700">Client Background Story</h4>
                    {!isEditingSummary && (
                        <button
                            type="button"
                            onClick={() => setIsEditingSummary(true)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-[#2B87C2] hover:text-[#206f9f] transition-colors px-2 py-1 rounded-lg hover:bg-blue-50"
                        >
                            <Pencil size={13} />
                            Edit
                        </button>
                    )}
                    {isEditingSummary && (
                        <button
                            type="button"
                            onClick={() => setIsEditingSummary(false)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-green-600 hover:text-green-700 transition-colors px-2 py-1 rounded-lg hover:bg-green-50"
                        >
                            <Check size={13} />
                            Done
                        </button>
                    )}
                </div>
                {isEditingSummary ? (
                    <textarea
                        value={editedSummary}
                        onChange={(e) => {
                            setEditedSummary(e.target.value);
                            useReferralStore.setState({ backgroundSummary: e.target.value });
                        }}
                        className="w-full min-h-[100px] p-4 text-sm border border-[#2B87C2]/40 rounded-2xl bg-white text-gray-800 resize-none outline-none focus:ring-2 focus:ring-[#2B87C2]/30 transition-all"
                        autoFocus
                        placeholder="Enter background summary..."
                    />
                ) : (
                    <div
                        className="w-full min-h-[100px] p-4 text-sm border border-gray-100 rounded-2xl bg-gray-50/50 text-gray-600 whitespace-pre-wrap cursor-pointer hover:border-gray-200 transition-colors"
                        onClick={() => setIsEditingSummary(true)}
                        title="Click to edit"
                    >
                        {editedSummary || <span className="text-gray-400 italic">No background summary provided. Click to add one.</span>}
                    </div>
                )}
            </div>

            <div className="space-y-4">
                <div className="flex flex-col items-start justify-start">
                    <h4 className="font-bold text-gray-700">Selected Services</h4>
                    <p><i className="text-sm font-light text-muted-foreground">
                        {selectedServices.length} Pending Referrals will be created for Departmental Heads
                    </i></p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedServices.map((srv, idx) => (
                        <div key={idx} className="p-4 border border-gray-100 rounded-2xl bg-white shadow-sm flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                                <p className="text-sm text-gray-500 font-bold">Department</p>
                                <p className="text-sm text-[#2B87C2] font-semibold">{srv.departmentName}</p>
                            </div>
                            <div className="flex justify-between items-center">
                                <p className="text-xs text-gray-500 font-bold">Service Opted</p>
                                <p className="text-xs text-[#2B87C2] font-medium">{srv.serviceName}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-2">
                <p className="font-bold">Created By</p>
                <div className="flex justify-between items-center text-sm p-6 border border-gray-100 rounded-3xl bg-white shadow-sm ">
                    <span className="text-[#2B87C2]">{currentUser?.fullName}</span>
                    <span className="text-[#2B87C2]">{currentUser?.email}</span>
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
