import { useEffect, useMemo, useState } from "react";
import { Search, Inbox } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { closeModal } from "@/stores/modalStore";
import {
    useGetClientsByDepartmentHeadOwnersQuery,
    useGetClientsByDepartmentServicesQuery,
} from "@/hooks/api/useClientQueries";
import {
    useRaiseReferralRequestMutation,
    useGetMyReferralRequestsQuery,
} from "@/hooks/api/useReferralRequestQueries";

const statusStyles: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-700 border border-amber-200",
    APPROVED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    REJECTED: "bg-red-50 text-red-600 border border-red-200",
};

// Staff-facing modal with two tabs:
//  - "New Request": search across the clients you can see but do not own
//    (DH Clients + Department Clients) and raise a request to refer one of them.
//  - "My Requests": the requests you've already raised and their current status,
//    so you can see once your department head has approved or rejected them.
export function RaiseRequestModal() {
    const [tab, setTab] = useState<"new" | "mine">("new");

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selected, setSelected] = useState<any>(null);

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search), 400);
        return () => clearTimeout(t);
    }, [search]);

    const params = { search: debouncedSearch, page: 1, limit: 50 } as any;
    const { data: dhData, isFetching: isFetchingDh } = useGetClientsByDepartmentHeadOwnersQuery(params);
    const { data: deptData, isFetching: isFetchingDept } = useGetClientsByDepartmentServicesQuery(params);

    const raiseMutation = useRaiseReferralRequestMutation();

    // My own raised requests + their statuses.
    const { data: myRequestsData, isLoading: isLoadingMine } = useGetMyReferralRequestsQuery({ page: 1, limit: 50 } as any);
    const myRequests: any[] = myRequestsData?.data?.requests || [];
    const pendingMine = myRequests.filter((r) => (r.status || "PENDING").toUpperCase() === "PENDING").length;

    // Merge both sources and de-duplicate by email (falling back to id).
    const clients = useMemo(() => {
        const combined = [...(dhData?.clients || []), ...(deptData?.clients || [])];
        const seen = new Set<string>();
        const unique: any[] = [];
        for (const c of combined) {
            const key = (c.email || c.id || "").toString().toLowerCase();
            if (!key || seen.has(key)) continue;
            seen.add(key);
            unique.push(c);
        }
        return unique;
    }, [dhData, deptData]);

    const isFetching = isFetchingDh || isFetchingDept;

    const handleRaise = () => {
        if (!selected) return;
        raiseMutation.mutate(
            {
                clientId: selected.clientId ?? selected.id ?? null,
                clientName: selected.fullName,
                clientEmail: selected.email,
                clientPhone: selected.phone,
                clientCompany: selected.companyName,
                service: selected.service,
                departmentName: selected.departmentName,
            },
            {
                onSuccess: () => {
                    // Jump to "My Requests" so they immediately see the new PENDING row.
                    setSelected(null);
                    setSearch("");
                    setTab("mine");
                },
            }
        );
    };

    const pillClass = (active: boolean) =>
        `inline-flex items-center gap-2 h-9 px-4 rounded-full text-sm font-semibold transition-all ${
            active
                ? "bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50 border border-gray-100"
        }`;

    return (
        <div className="bg-white px-8 pb-8 pt-0 h-full flex flex-col">
            {/* Tabs */}
            <div className="flex items-center gap-2 mb-3">
                <button className={pillClass(tab === "new")} onClick={() => setTab("new")}>
                    New Request
                </button>
                <button className={pillClass(tab === "mine")} onClick={() => setTab("mine")}>
                    My Requests
                    {pendingMine > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[10px] font-bold text-white bg-amber-500">
                            {pendingMine}
                        </span>
                    )}
                </button>
            </div>

            {tab === "new" ? (
                <>
                    <p className="text-sm text-gray-500 mb-3">
                        Search a client from your <span className="font-semibold text-gray-700">DH Clients</span> or{" "}
                        <span className="font-semibold text-gray-700">Department Clients</span>, then raise a request to your
                        department head for permission to refer them.
                    </p>

                    <div className="relative mx-1 mb-3">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search client by name, email or company"
                            className="pl-10 h-12 bg-gray-50/50 border-gray-200 rounded-xl focus:ring-[#73C14F]"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            autoFocus
                        />
                    </div>

                    <div className="h-[320px] overflow-y-auto custom-scrollbar border border-gray-100 rounded-xl bg-white shadow-sm">
                        {clients.length > 0 ? (
                            <div className="divide-y divide-gray-100">
                                {clients.map((client) => {
                                    const key = client.clientId ?? client.id ?? client.email;
                                    const selectedKey = selected?.clientId ?? selected?.id ?? selected?.email;
                                    const isSelected = selectedKey && key && selectedKey === key;
                                    return (
                                        <button
                                            key={key}
                                            onClick={() => setSelected(client)}
                                            className={`w-full px-4 py-3 text-left transition-colors flex items-center justify-between group
                                                ${isSelected ? "bg-[#73C14F]/10 hover:bg-[#73C14F]/20" : "hover:bg-gray-50"}`}
                                        >
                                            <div>
                                                <div className={`font-medium ${isSelected ? "text-[#73C14F]" : "text-gray-900 group-hover:text-gray-700"}`}>
                                                    {client.fullName || client.companyName || "Unnamed client"}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-0.5">
                                                    {client.companyName ? `${client.companyName} • ` : ""}{client.email || "no email"}
                                                    {client.service ? ` • ${client.service}` : ""}
                                                </div>
                                            </div>
                                            {isSelected && <div className="w-2 h-2 rounded-full bg-[#73C14F]" />}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                                <Search className="w-8 h-8 opacity-20" />
                                <p className="text-sm">{isFetching ? "Searching…" : "No clients found"}</p>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-4 pt-4 mt-auto">
                        <Button
                            variant="ghost"
                            className="text-gray-500 h-12 px-8 font-bold hover:bg-gray-50 bg-white border border-gray-100 rounded-xl"
                            onClick={() => closeModal()}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="bg-[#2B87C2] hover:bg-[#236da1] text-white px-8 h-12 rounded-xl font-bold shadow-md shadow-[#2B87C2]/20 disabled:opacity-50"
                            onClick={handleRaise}
                            disabled={!selected || raiseMutation.isPending}
                        >
                            {raiseMutation.isPending ? "Raising…" : "Raise Request"}
                        </Button>
                    </div>
                </>
            ) : (
                <>
                    <p className="text-sm text-gray-500 mb-3">
                        The requests you've raised and their status. Once a request is{" "}
                        <span className="font-semibold text-emerald-600">approved</span>, that client becomes selectable in{" "}
                        <span className="font-semibold text-gray-700">Add New Refer</span>.
                    </p>

                    <div className="h-[320px] overflow-y-auto custom-scrollbar border border-gray-100 rounded-xl bg-white shadow-sm">
                        {isLoadingMine ? (
                            <div className="h-full flex items-center justify-center text-gray-400 text-sm">Loading your requests…</div>
                        ) : myRequests.length > 0 ? (
                            <div className="divide-y divide-gray-100">
                                {myRequests.map((r) => {
                                    const status = (r.status || "PENDING").toUpperCase();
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
                                                {status === "REJECTED" && r.reviewNote ? (
                                                    <div className="text-xs text-red-500 mt-1 truncate">Note: {r.reviewNote}</div>
                                                ) : null}
                                            </div>
                                            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${statusStyles[status] || statusStyles.PENDING}`}>
                                                {status}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                                <Inbox className="w-8 h-8 opacity-20" />
                                <p className="text-sm">You haven't raised any requests yet</p>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-4 pt-4 mt-auto">
                        <Button
                            variant="ghost"
                            className="text-gray-500 h-12 px-8 font-bold hover:bg-gray-50 bg-white border border-gray-100 rounded-xl"
                            onClick={() => closeModal()}
                        >
                            Close
                        </Button>
                        <Button
                            className="bg-[#2B87C2] hover:bg-[#236da1] text-white px-8 h-12 rounded-xl font-bold shadow-md shadow-[#2B87C2]/20"
                            onClick={() => setTab("new")}
                        >
                            New Request
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}
