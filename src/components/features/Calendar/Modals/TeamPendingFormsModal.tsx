import { useGetPendingFormsSummaryQuery, useTriggerPendingFormsSyncMutation } from "@/hooks/queries/pendingFormsSummaryQueries";
import { Button } from "@/components/ui/button";
import { RefreshCw, Users, Database } from "lucide-react";
import { closeModal } from "@/stores/modalStore";

export function TeamPendingFormsModal() {
    const { data: summaries, isLoading } = useGetPendingFormsSummaryQuery();
    const syncMutation = useTriggerPendingFormsSyncMutation();

    const handleSync = async () => {
        await syncMutation.mutateAsync();
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <Users className="text-[#2B87C2]" />
                        Team Pending Forms Summary
                    </h2>
                    <p className="text-sm text-gray-500">Daily snapshot of staff form activity</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSync}
                        disabled={syncMutation.isPending}
                        className="flex items-center gap-2"
                    >
                        <RefreshCw size={14} className={syncMutation.isPending ? "animate-spin" : ""} />
                        Sync On Demand
                    </Button>
                </div>
            </div>

            {isLoading ? (
                <div className="py-8 text-center text-gray-500">Loading summaries...</div>
            ) : !summaries || summaries.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-xl border border-gray-100">
                    <Database size={32} className="mb-2 opacity-50" />
                    <p>No summary data available.</p>
                </div>
            ) : (
                <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
                    <table className="w-full text-sm text-left text-gray-600">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Staff Member</th>
                                <th className="px-4 py-3 font-semibold">Departments</th>
                                <th className="px-4 py-3 font-semibold text-center">Registered Meetings</th>
                                <th className="px-4 py-3 font-semibold text-center">Unfilled Forms</th>
                                <th className="px-4 py-3 font-semibold text-center">Filled Forms</th>
                                <th className="px-4 py-3 font-semibold text-right">Last Updated</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {summaries.map((summary) => (
                                <tr key={summary.id} className="bg-white hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="font-semibold text-gray-800">{summary.userName}</div>
                                        <div className="text-xs text-gray-500">{summary.userEmail}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {summary.departmentsNames?.map((dept, i) => (
                                                <span key={i} className="px-2 py-0.5 text-[10px] font-medium bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
                                                    {dept}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                                            {summary.totalRegisteredMeetings || 0}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${summary.totalUnfilledForms > 0 ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-gray-100 text-gray-600'}`}>
                                            {summary.totalUnfilledForms}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-100">
                                            {summary.totalFilledForms}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right text-xs text-gray-500">
                                        {new Date(summary.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex justify-end mt-6">
                <Button onClick={closeModal} variant="outline">Close</Button>
            </div>
        </div>
    );
}
