import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AppTable } from "@/components/shared/AppTable";
import { getModalMeetingColumns, modalReferralColumns } from "@/constants/referralConstants";
import { useGetClientMeetingReportsQuery } from "@/hooks/queries/meetingQueries";
import { useGetClientReferralsQuery } from "@/hooks/api/useReferralQueries";
import { useGetAllServicesQuery } from "@/hooks/queries/serviceQueries";

interface ClientHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    clientEmail: string;
    clientName: string;
}

export function ClientHistoryModal({ isOpen, onClose, clientEmail, clientName }: ClientHistoryModalProps) {
    const [activeTab, setActiveTab] = useState<"meetings" | "referrals">("meetings");

    const { data: meetingsRes, isLoading: isLoadingMeetings } = useGetClientMeetingReportsQuery(isOpen ? clientEmail : "");
    const { data: referralsRes, isLoading: isLoadingReferrals } = useGetClientReferralsQuery(isOpen ? clientEmail : "");
    const { data: servicesData } = useGetAllServicesQuery();

    const allServices = servicesData?.data?.services || [];
    const pastMeetings = meetingsRes?.data?.reports || [];
    const referralHistory = referralsRes?.data?.referrals || [];

    const meetingColumns = getModalMeetingColumns(allServices);
    const referralColumns = modalReferralColumns;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="w-[95vw] sm:max-w-[800px] md:max-w-[950px] lg:max-w-[1000px] xl:max-w-[1200px] p-6 overflow-hidden border-none shadow-2xl rounded-3xl flex flex-col h-[700px]">
                <DialogTitle className="text-2xl font-bold text-[#1E293B]">
                    Client History: {clientName}
                </DialogTitle>
                <DialogDescription>
                    View past interaction records and referred services.
                </DialogDescription>
                
                <div className="mt-2 flex flex-col min-h-0 flex-1">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-100 mb-6 shrink-0">
                        <button
                            type="button"
                            onClick={() => setActiveTab("meetings")}
                            className={`py-3 px-6 text-sm font-semibold border-b-2 transition-colors ${
                                activeTab === "meetings"
                                    ? "border-[#2B87C2] text-[#2B87C2]"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            Past Meetings
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("referrals")}
                            className={`py-3 px-6 text-sm font-semibold border-b-2 transition-colors ${
                                activeTab === "referrals"
                                    ? "border-[#2B87C2] text-[#2B87C2]"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            Referral History
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-auto custom-scrollbar border border-gray-100 rounded-2xl bg-white shadow-sm flex flex-col">
                        {activeTab === "meetings" && (
                            isLoadingMeetings ? (
                                <div className="flex justify-center items-center h-48 text-gray-400">Loading meetings...</div>
                            ) : (
                                <AppTable 
                                    data={pastMeetings} 
                                    columns={meetingColumns} 
                                    emptyMessage="No past meeting reports found for this client."
                                    striped
                                />
                            )
                        )}

                        {activeTab === "referrals" && (
                            isLoadingReferrals ? (
                                <div className="flex justify-center items-center h-48 text-gray-400">Loading referrals...</div>
                            ) : (
                                <AppTable 
                                    data={referralHistory} 
                                    columns={referralColumns} 
                                    emptyMessage="No previous referrals found for this client."
                                    striped
                                />
                            )
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
