import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth";
import { useCreateMeetingReport, useUpdateMeetingReport } from "@/hooks/mutations/meetingMutations";
import { closeModal, openModal } from "@/stores/modalStore";
import { useGetAllServicesQuery } from "@/hooks/queries/serviceQueries";
import { useGetAllDepartmentsQuery } from "@/hooks/queries/departmentQueries";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { getGraphToken } from "@/api/graphAPI";
import {  ChevronDown, AlertTriangle } from "lucide-react";
import { AddReferral } from "@/components/features/Referrals/AddReferral";
import { setMandatoryFlowData } from "@/stores/referralStore";
import { CustomSpinner } from "@/components/shared/CustomSpinner";

interface Attendee {
    name: string;
    email: string;
}

export function ClientMeetingModal({ meeting, existingReport }: { meeting: any, existingReport?: any }) {
    const { instance, accounts } = useMsal();
    const { currentUser } = useAuthStore();
    const createMutation = useCreateMeetingReport();
    const updateMutation = useUpdateMeetingReport();

    // Attendees list from the meeting (all external)
    const [attendees, setAttendees] = useState<Attendee[]>([]);
    const [selectedAttendee, setSelectedAttendee] = useState<Attendee | null>(
        existingReport?.clientName
            ? { name: existingReport.clientName, email: existingReport.clientEmail || "" }
            : null
    );
    const [attendeeDropdownOpen, setAttendeeDropdownOpen] = useState(false);

    const [subject] = useState(meeting?.subject || "");
    const [purposeOfMeeting, setPurpose] = useState("");
    const [servicesDiscussed, setServicesDiscussed] = useState<string[]>(existingReport?.servicesDiscussed || []);
    const [wantsReferral, setWantsReferral] = useState<"yes" | "no" | null>(null);
    const [backgroundSummary, setBackgroundSummary] = useState("");
    const [reason, setReason] = useState("");
    const [loadingDetails, setLoadingDetails] = useState(true);

    const { data: servicesData } = useGetAllServicesQuery();
    const { data: deptsData } = useGetAllDepartmentsQuery();
    const activeDeptIds = (deptsData?.data?.depts || []).filter((d: any) => d.isActive).map((d: any) => d.id);
    const allServices = (servicesData?.data?.services || []).filter((s: any) => s.serviceName !== "Admin" && activeDeptIds.includes(s.departmentId));

    const eventDate = meeting?.start?.dateTime ? new Date(meeting.start.dateTime) : new Date();

    useEffect(() => {
        const loadDetails = async () => {
            if (meeting && meeting.id) {
                try {
                    const token = await getGraphToken(instance, accounts[0]);
                    const { getEvent } = await import("@/api/graphAPI");
                    const details = await getEvent(token, meeting.id);

                    if (details && details.attendees) {
                        const myEmail = accounts[0]?.username?.toLowerCase();
                        // Collect ALL external attendees
                        const externalAttendeesPromises: Promise<Attendee>[] = details.attendees
                            .filter((a: any) => a.emailAddress.address.toLowerCase() !== myEmail)
                            .map(async (a: any) => {
                                let name = a.emailAddress.name || a.emailAddress.address;
                                const email = a.emailAddress.address;

                                // If Graph API doesn't have a distinct display name (or just provides the email),
                                // try to get the real name from our database
                                try {
                                    const { fetchClientByExactEmailQuery } = await import("@/hooks/api/useClientQueries");
                                    const clientRes = await fetchClientByExactEmailQuery(email);
                                    if (clientRes?.data?.clients?.length > 0) {
                                        // find exact match in case search returned multiple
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

                        // Auto-select if only one external attendee
                        if (externalAttendees.length === 1) {
                            setSelectedAttendee(existingReport ? {
                                name: existingReport.clientName || externalAttendees[0].name,
                                email: existingReport.clientEmail || externalAttendees[0].email
                            } : externalAttendees[0]);
                        }
                    }
                } catch (err) {
                    console.error("Failed to load event details", err);
                } finally {
                    setLoadingDetails(false);
                }
            } else {
                setLoadingDetails(false);
            }
        };
        loadDetails();
    }, [meeting, instance, accounts]);

    const handleSubmit = async () => {
        if (!wantsReferral) {
            alert("Please specify if the client wants a referral.");
            return;
        }

        const clientName = selectedAttendee?.name || "";
        const clientEmail = selectedAttendee?.email || "";

        const payload = {
            meetingId: meeting.id,
            meetingType: "CLIENT",
            clientName,
            clientEmail,
            purposeOfMeeting,
            servicesDiscussed: servicesDiscussed,
            wantsReferral: wantsReferral === "yes",
            backgroundSummary: wantsReferral === "yes" ? backgroundSummary : "",
            reason: wantsReferral === "no" ? reason : "",
            status: "COMPLETED"
        };

        const handleSuccess = () => {
            if (wantsReferral === "yes") {
                const fullServices = allServices.filter((s: any) => servicesDiscussed.includes(s.id)).map((s: any) => ({
                    serviceId: s.id,
                    serviceName: s.serviceName,
                    departmentId: s.departmentId,
                    departmentName: s.departmentName
                }));
                const formDataToSave = {
                    clientName,
                    clientEmail,
                    purposeOfMeeting,
                    backgroundSummary,
                    servicesDiscussed: fullServices
                };
                setMandatoryFlowData(true, formDataToSave);
                openModal(<AddReferral isMandatoryFlow={true} />, "Create Referral", "", "1200px", "", true, true);
            } else {
                closeModal();
            }
        };

        if (existingReport && existingReport.id) {
            updateMutation.mutate({ id: existingReport.id, payload }, { onSuccess: handleSuccess });
        } else {
            createMutation.mutate(payload, { onSuccess: handleSuccess });
        }
    };

    return (
        <div className="flex flex-col max-h-[82vh] bg-white text-[#1E293B]">
            <div className={`flex-1 overflow-y-auto px-8 pt-8 pb-6 space-y-6 custom-scrollbar relative ${loadingDetails ? 'opacity-50 pointer-events-none' : ''}`}>
                {loadingDetails && (
                    <div className="flex-1 flex items-center justify-center p-8"><CustomSpinner /></div>
                )}

                <div className="border-b border-gray-100 pb-4">
                    <h2 className="text-2xl font-bold text-[#1E293B]">Client Meeting Details</h2>
                    <p className="text-gray-500 text-sm mt-1">Classify this meeting to proceed</p>
                </div>

                <div className="space-y-4">
                    {/* Client Attendee Selector */}
                    <div className="space-y-2">
                        <Label className="font-bold text-gray-700">Select Client</Label>
                        {attendees.length === 0 && !loadingDetails ? (
                            <div className="h-11 rounded-xl bg-gray-50 border border-gray-200 flex items-center px-3 text-gray-500 text-sm">
                                No external attendees found for this meeting
                            </div>
                        ) : attendees.length === 1 ? (
                            // Single attendee — show as a read-only prefilled field
                            <div className="h-11 rounded-xl bg-gray-50 border border-gray-200 flex items-center px-3">
                                <span className="text-gray-800 font-medium text-sm">
                                    {attendees[0].name && attendees[0].name !== attendees[0].email
                                        ? `${attendees[0].name} (${attendees[0].email})`
                                        : attendees[0].email}
                                </span>
                            </div>
                        ) : (
                            // Multiple attendees — show dropdown
                            <DropdownMenu open={attendeeDropdownOpen} onOpenChange={setAttendeeDropdownOpen}>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-full h-11 justify-between font-normal border-gray-200 rounded-xl hover:bg-gray-50 text-left"
                                    >
                                        <span className={selectedAttendee ? "text-gray-900 font-medium" : "text-gray-400"}>
                                            {selectedAttendee
                                                ? selectedAttendee.name && selectedAttendee.name !== selectedAttendee.email
                                                    ? `${selectedAttendee.name} (${selectedAttendee.email})`
                                                    : selectedAttendee.email
                                                : "Select a client from meeting attendees"}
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
                                            <span className="font-semibold text-gray-900">
                                                {a.name && a.name !== a.email
                                                    ? `${a.name} (${a.email})`
                                                    : a.email}
                                            </span>
                                        </button>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label className="font-bold text-gray-700">Subject</Label>
                        <Input value={subject} disabled className="h-11 rounded-xl bg-gray-50 text-gray-800 font-medium" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="font-bold text-gray-700">Meeting Date*</Label>
                            <Input value={eventDate.toLocaleDateString()} disabled className="h-11 rounded-xl bg-gray-50 text-gray-800 font-medium" />
                        </div>
                        <div className="space-y-2">
                            <Label className="font-bold text-gray-700">Time</Label>
                            <Input value={eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} disabled className="h-11 rounded-xl bg-gray-50 text-gray-800 font-medium" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="font-bold text-gray-700">Logged In User / Recorder</Label>
                        <Input value={currentUser?.fullName || ""} disabled className="h-11 rounded-xl bg-gray-50 text-gray-800 font-medium" />
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-6 grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label className="font-bold text-gray-700">Purpose of Meeting</Label>
                        <Input value={purposeOfMeeting} onChange={(e) => setPurpose(e.target.value)} className="h-11 rounded-xl" placeholder="e.g., Financial Review" />
                    </div>
                    <div className="space-y-2">
                        <Label className="font-bold text-gray-700">Services Discussed</Label>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-full h-11 justify-between font-normal border-gray-200 rounded-xl hover:bg-gray-50">
                                    <span className="truncate">
                                        {servicesDiscussed.length > 0
                                            ? allServices.filter((s: any) => servicesDiscussed.includes(s.id)).map((s: any) => s.serviceName).join(", ")
                                            : "Select services"}
                                    </span>
                                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] rounded-xl z-50">
                                {allServices.map((s: any) => (
                                    <DropdownMenuCheckboxItem
                                        key={s.id}
                                        checked={servicesDiscussed.includes(s.id)}
                                        onCheckedChange={(checked) => {
                                            setServicesDiscussed(prev =>
                                                checked
                                                    ? [...prev, s.id]
                                                    : prev.filter(id => id !== s.id)
                                            )
                                        }}
                                    >
                                        {s.serviceName}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-3 flex-wrap">
                        <Label className="font-bold text-gray-700">Does client want the referral ?</Label>
                        {wantsReferral === "yes" && (
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-red-500 animate-in fade-in duration-200">
                                <AlertTriangle size={13} className="shrink-0" />
                                If selected Yes, completing subsequent Create Referral Form is mandatory
                            </span>
                        )}
                    </div>
                    <RadioGroup
                        value={wantsReferral || ""}
                        onValueChange={(val: "yes" | "no") => setWantsReferral(val)}
                        className="flex gap-10 p-4 border border-gray-200 rounded-xl bg-gray-50/50"
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="yes" id="r-yes" />
                            <Label htmlFor="r-yes" className="font-semibold cursor-pointer">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="no" id="r-no" />
                            <Label htmlFor="r-no" className="font-semibold cursor-pointer">No</Label>
                        </div>
                    </RadioGroup>
                </div>

                {wantsReferral === "yes" && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                        <Label className="font-bold text-gray-700">Background Summary</Label>
                        <Textarea
                            value={backgroundSummary}
                            onChange={(e) => setBackgroundSummary(e.target.value)}
                            placeholder="Enter background summary for the referral workflow..."
                            className="min-h-[100px] rounded-xl border-gray-200 resize-none p-3"
                        />
                    </div>
                )}

                {wantsReferral === "no" && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                        <Label className="font-bold text-gray-700">Reason</Label>
                        <Textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Why didn't they want a referral?"
                            className="min-h-[100px] rounded-xl border-gray-200 resize-none p-3"
                        />
                    </div>
                )}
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
                    disabled={createMutation.isPending || updateMutation.isPending || (wantsReferral === 'yes' ? !backgroundSummary : !reason)}
                    className="h-11 px-8 rounded-xl bg-[#2B87C2] hover:bg-[#206f9f] text-white font-bold"
                >
                    {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Next"}
                </Button>
            </div>
        </div>
    );
}
