import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { closeModal } from "@/stores/modalStore";
import { useCreateMeetingReport } from "@/hooks/mutations/meetingMutations";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMsal } from "@azure/msal-react";
import { getGraphToken } from "@/api/graphAPI";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

interface Attendee {
    name: string;
    email: string;
}

export function NonClientMeetingModal({ meeting }: { meeting: any }) {
    const { instance, accounts } = useMsal();
    const createMutation = useCreateMeetingReport();
    const [reason, setReason] = useState("");

    const [attendees, setAttendees] = useState<Attendee[]>([]);
    const [selectedAttendee, setSelectedAttendee] = useState<Attendee | null>(null);
    const [attendeeDropdownOpen, setAttendeeDropdownOpen] = useState(false);
    const [loadingAttendees, setLoadingAttendees] = useState(true);

    useEffect(() => {
        const loadAttendees = async () => {
            if (meeting && meeting.id) {
                try {
                    const token = await getGraphToken(instance, accounts[0]);
                    const { getEvent } = await import("@/api/graphAPI");
                    const details = await getEvent(token, meeting.id);

                    if (details && details.attendees) {
                        const myEmail = accounts[0]?.username?.toLowerCase();
                        const externalAttendeesPromises: Promise<Attendee>[] = details.attendees
                            .filter((a: any) => a.emailAddress.address.toLowerCase() !== myEmail)
                            .map(async (a: any) => {
                                let name = a.emailAddress.name || a.emailAddress.address;
                                const email = a.emailAddress.address;

                                // Try fetching name from backend if Graph API only sent the email as the name
                                try {
                                    const { fetchClientByExactEmailQuery } = await import("@/hooks/api/useClientQueries");
                                    const clientRes = await fetchClientByExactEmailQuery(email);
                                    if (clientRes?.data?.clients?.length > 0) {
                                        const exactClient = clientRes.data.clients.find((c: any) => c.email?.toLowerCase() === email.toLowerCase());
                                        if (exactClient && exactClient.fullName) {
                                            name = exactClient.fullName;
                                        }
                                    }
                                } catch (err) {
                                    console.error("Failed to fetch client real name for", email, err);
                                }

                                return { name, email };
                            });

                        const externalAttendees = await Promise.all(externalAttendeesPromises);

                        setAttendees(externalAttendees);

                        // Auto-select if only one
                        if (externalAttendees.length === 1) {
                            setSelectedAttendee(externalAttendees[0]);
                        }
                    }
                } catch (err) {
                    console.error("Failed to load attendees", err);
                } finally {
                    setLoadingAttendees(false);
                }
            } else {
                setLoadingAttendees(false);
            }
        };
        loadAttendees();
    }, [meeting, instance, accounts]);

    const formatAttendee = (a: Attendee) =>
        a.name && a.name !== a.email ? `${a.name} (${a.email})` : a.email;

    const handleSubmit = async () => {
        const payload = {
            meetingId: meeting.id,
            meetingType: "NON_CLIENT",
            reason: reason,
            clientName: selectedAttendee?.name && selectedAttendee.name !== selectedAttendee.email
                ? selectedAttendee.name
                : undefined,
            clientEmail: selectedAttendee?.email || undefined,
            wantsReferral: false,
        };

        createMutation.mutate(payload, {
            onSuccess: () => {
                closeModal();
            }
        });
    };

    return (
        <div className="flex flex-col max-h-[82vh] bg-white text-[#1E293B]">
            <div className="flex-1 overflow-y-auto px-8 pt-8 pb-6 space-y-6 custom-scrollbar">
                <div className="border-b border-gray-100 pb-4">
                    <h2 className="text-2xl font-bold text-[#1E293B]">Non-Client Meeting</h2>
                    <p className="text-gray-500 text-sm mt-1">Please provide details about this non-client meeting.</p>
                </div>

                {/* Attendee Selector */}
                <div className="space-y-2">
                    <Label className="font-bold text-gray-700">Select Client</Label>

                    {loadingAttendees ? (
                        <div className="h-11 rounded-xl border border-gray-200 bg-gray-50 flex items-center px-3 gap-2 text-gray-400 text-sm">
                            <></>
                            Loading attendees...
                        </div>
                    ) : attendees.length === 0 ? (
                        <div className="h-11 rounded-xl border border-gray-200 bg-gray-50 flex items-center px-3 text-gray-400 text-sm">
                            No external attendees found
                        </div>
                    ) : attendees.length === 1 ? (
                        <div className="h-11 rounded-xl bg-gray-50 border border-gray-200 flex items-center px-3">
                            <span className="text-gray-800 font-medium text-sm">
                                {formatAttendee(attendees[0])}
                            </span>
                        </div>
                    ) : (
                        <DropdownMenu open={attendeeDropdownOpen} onOpenChange={setAttendeeDropdownOpen}>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-full h-11 justify-between font-normal border-gray-200 rounded-xl hover:bg-gray-50 text-left"
                                >
                                    <span className={selectedAttendee ? "text-gray-900 font-medium" : "text-gray-400"}>
                                        {selectedAttendee ? formatAttendee(selectedAttendee) : "Select a client from meeting attendees"}
                                    </span>
                                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className="rounded-xl z-50 p-1"
                                style={{ width: "var(--radix-dropdown-menu-trigger-width)" }}
                                sideOffset={4}
                            >
                                {attendees.map((a) => (
                                    <button
                                        key={a.email}
                                        onClick={() => {
                                            setSelectedAttendee(a);
                                            setAttendeeDropdownOpen(false);
                                        }}
                                        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition-colors ${selectedAttendee?.email === a.email ? "bg-blue-50" : ""
                                            }`}
                                    >
                                        <span className="font-semibold text-gray-900">{formatAttendee(a)}</span>
                                    </button>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>

                <div className="space-y-2">
                    <Label className="font-bold text-gray-700">Reason <span className="text-red-400">*</span></Label>
                    <Textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="E.g., Internal team sync, vendor discussion, etc."
                        className="min-h-[120px] rounded-xl border-gray-200 resize-none p-3"
                    />
                </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-8 py-4 border-t border-gray-100 shrink-0 bg-gray-50/50">
                <Button
                    variant="outline"
                    onClick={closeModal}
                    className="h-11 px-6 rounded-xl border-gray-200 hover:bg-gray-50 text-gray-600 font-bold"
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    disabled={createMutation.isPending || !reason.trim()}
                    className="h-11 px-8 rounded-xl bg-[#2B87C2] hover:bg-[#206f9f] text-white font-bold"
                >
                    {createMutation.isPending ? "Saving..." : "Submit"}
                </Button>
            </div>
        </div>
    );
}
