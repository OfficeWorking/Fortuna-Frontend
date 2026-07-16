import { useState } from "react";
import { Inbox, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    useGetDHReferralRequestsQuery,
    useUpdateReferralRequestStatusMutation,
} from "@/hooks/api/useReferralRequestQueries";

const statusStyles: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-700 border border-amber-200",
    APPROVED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    REJECTED: "bg-red-50 text-red-600 border border-red-200",
};

// Department-head-facing modal: review referral-access requests raised by the
// members of your department and approve or reject each one.
export function DHRequestsModal() {
    const { data, isLoading } = useGetDHReferralRequestsQuery({ page: 1, limit: 50 } as any);
    const updateMutation = useUpdateReferralRequestStatusMutation();
    const [actingId, setActingId] = useState<string | null>(null);

    const requests: any[] = data?.data?.requests || [];

    const act = (id: string, status: "APPROVED" | "REJECTED") => {
        setActingId(id);
        updateMutation.mutate({ id, status }, { onSettled: () => setActingId(null) });
    };

    return (
        <div className="bg-white px-8 pb-8 pt-0 h-full flex flex-col">
            <p className="text-sm text-gray-500 mb-3">
                Requests raised by your department members to refer clients they can see but do not own. Approving a
                request lets that staff member select the client in <span className="font-semibold text-gray-700">Add New Refer</span>.
            </p>

            <div className="flex-1 min-h-[320px] max-h-[420px] overflow-y-auto custom-scrollbar border border-gray-100 rounded-xl bg-white shadow-sm">
                {isLoading ? (
                    <div className="h-full flex items-center justify-center text-gray-400 text-sm py-16">Loading requests…</div>
                ) : requests.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                        {requests.map((r) => {
                            const isPending = (r.status || "").toUpperCase() === "PENDING";
                            const isActing = actingId === r.id && updateMutation.isPending;
                            return (
                                <div key={r.id} className="px-4 py-3 flex items-center justify-between gap-4">
                                    <div className="min-w-0">
                                        <div className="font-medium text-gray-900 truncate">
                                            {r.clientName || r.clientCompany || "Unnamed client"}
                                            {r.clientCompany && r.clientName ? (
                                                <span className="text-gray-400 font-normal"> • {r.clientCompany}</span>
                                            ) : null}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-0.5 truncate">
                                            {r.clientEmail || "no email"}{r.service ? ` • ${r.service}` : ""}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1 truncate">
                                            Requested by <span className="font-medium text-gray-600">{r.requestedByName || r.requestedByEmail}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusStyles[(r.status || "PENDING").toUpperCase()] || statusStyles.PENDING}`}>
                                            {(r.status || "PENDING").toUpperCase()}
                                        </span>
                                        {isPending && (
                                            <>
                                                <Button
                                                    className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-50"
                                                    onClick={() => act(r.id, "APPROVED")}
                                                    disabled={isActing}
                                                >
                                                    <Check className="w-4 h-4 mr-1" /> Approve
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    className="h-9 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold disabled:opacity-50"
                                                    onClick={() => act(r.id, "REJECTED")}
                                                    disabled={isActing}
                                                >
                                                    <X className="w-4 h-4 mr-1" /> Reject
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2 py-16">
                        <Inbox className="w-8 h-8 opacity-20" />
                        <p className="text-sm">No requests yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}
