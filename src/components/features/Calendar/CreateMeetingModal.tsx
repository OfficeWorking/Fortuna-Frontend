import {
    Calendar as CalendarIcon,
    Clock,
    Video,
    Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { closeModal } from "@/stores/modalStore";
import { useState, useMemo, useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { createTeamsMeeting, getGraphToken, getSchedules, deleteTeamsMeeting } from "@/api/graphAPI";
import { toast } from "sonner";
import { format, addMinutes, isSameDay, differenceInMinutes, startOfDay, addHours, parseISO, isBefore, startOfMinute } from "date-fns";
import { AttendeeSelector } from "@/components/common/AttendeeSelector";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as ShadcnCalendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useCreateMeetingReport } from "@/hooks/mutations/meetingMutations";
import { CustomSpinner } from "@/components/shared/CustomSpinner";

export function CreateMeetingModal({ initialEvent, initialDate }: { initialEvent?: any, initialDate?: Date }) {
    const { instance, accounts } = useMsal();

    // Initial State defaults
    const [title, setTitle] = useState(initialEvent?.subject || "");
    const [date, setDate] = useState(initialEvent ? format(new Date(initialEvent.start.dateTime), "yyyy-MM-dd") : format(initialDate || new Date(), "yyyy-MM-dd"));
    // Set default time to current time
    const [time, setTime] = useState(initialEvent ? format(new Date(initialEvent.start.dateTime), "HH:mm") : format(new Date(), "HH:mm"));
    const [duration, setDuration] = useState("60");
    const [attendees, setAttendees] = useState<string[]>([]);
    const [description, setDescription] = useState("");
    const [isClientService, setIsClientService] = useState(false);

    const [isChecking, setIsChecking] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [loadingDetails, setLoadingDetails] = useState(!!initialEvent);
    const [availability, setAvailability] = useState<any[]>([]);
    const [permissionError, setPermissionError] = useState(false);

    const createReportMutation = useCreateMeetingReport();

    // Determine if the current user is the organizer.
    // If it's an existing event created by someone else, it should be read-only!
    const isReadOnly = initialEvent && initialEvent.organizer?.emailAddress?.address?.toLowerCase() !== accounts[0]?.username?.toLowerCase();

    const now = new Date();
    const today = format(now, "yyyy-MM-dd");
    const isToday = date === today;

    // True if the currently selected date+time is in the past
    const isPastDateTime = isBefore(startOfMinute(new Date(`${date}T${time}`)), startOfMinute(now));

    const timeOptions = useMemo(() => {
        const options = Array.from({ length: 48 }, (_, i) => {
            const hoursNum = Math.floor(i / 2);
            const hoursStr = hoursNum.toString().padStart(2, '0');
            const minsStr = (i % 2 === 0) ? '00' : '30';
            const value = `${hoursStr}:${minsStr}`;
            const display = hoursNum === 0 ? `12:${minsStr} AM` : hoursNum < 12 ? `${hoursNum}:${minsStr} AM` : hoursNum === 12 ? `12:${minsStr} PM` : `${hoursNum - 12}:${minsStr} PM`;
            return { value, display };
        });
        
        if (!options.find(o => o.value === time) && time) {
            const [h, m] = time.split(':');
            const hoursNum = parseInt(h);
            const display = hoursNum === 0 ? `12:${m} AM` : hoursNum < 12 ? `${hoursNum}:${m} AM` : hoursNum === 12 ? `12:${m} PM` : `${hoursNum - 12}:${m} PM`;
            options.push({ value: time, display });
            options.sort((a, b) => a.value.localeCompare(b.value));
        }
        return options;
    }, [time]);

    // Fetch full details if editing
    useEffect(() => {
        const loadDetails = async () => {
            if (initialEvent && initialEvent.id) {
                try {
                    setLoadingDetails(true);
                    const token = await getGraphToken(instance, accounts[0]);
                    const { getEvent } = await import("@/api/graphAPI");
                    const details = await getEvent(token, initialEvent.id);

                    if (details) {
                        // Populate fields
                        const rawContent = details.body?.content || details.bodyPreview || "";
                        // Strip HTML
                        const tempDiv = document.createElement("div");
                        tempDiv.innerHTML = rawContent;
                        const plainText = tempDiv.textContent || tempDiv.innerText || "";
                        setDescription(plainText);

                        if (details.attendees) {
                            const attendeeEmails = details.attendees.map((a: any) => a.emailAddress.address);
                            setAttendees(attendeeEmails);
                        }

                        // Calculate duration
                        const start = new Date(details.start.dateTime);
                        const end = new Date(details.end.dateTime);
                        const diffMin = differenceInMinutes(end, start);
                        setDuration(diffMin.toString());
                    }
                } catch (err) {
                    console.error("Failed to load event details", err);
                    toast.error("Failed to load full list of attendees");
                } finally {
                    setLoadingDetails(false);
                }
            }
        };
        loadDetails();
    }, [initialEvent, instance, accounts]);

    // Derived state for the meeting window
    const meetingStart = useMemo(() => {
        return new Date(`${date}T${time}`);
    }, [date, time]);

    const meetingEnd = useMemo(() => {
        return addMinutes(meetingStart, parseInt(duration));
    }, [meetingStart, duration]);

    // Check availability whenever strict dependencies change
    useEffect(() => {
        if (!attendees || attendees.length === 0) {
            setAvailability([]);
            setPermissionError(false);
            return;
        }

        const check = async () => {
            const emails = attendees.filter(e => e.includes("@"));

            // Include current user in the check to show their blue blocks
            const myEmail = accounts[0]?.username;
            if (myEmail && !emails.includes(myEmail)) {
                emails.push(myEmail);
            }

            if (emails.length === 0) return;

            try {
                setIsChecking(true);
                setPermissionError(false);
                // Don't pop up interaction for background checks
                const token = await getGraphToken(instance, accounts[0], false);

                // Get schedule for the whole day to render the timeline
                const dayStart = startOfDay(new Date(date));
                const dayEnd = addHours(dayStart, 24);

                const schedules = await getSchedules(token, emails, dayStart, dayEnd);
                setAvailability(schedules.value);
            } catch (error) {
                console.error("Failed to check availability", error);
                setPermissionError(true);
            } finally {
                setIsChecking(false);
            }
        };

        const timer = setTimeout(check, 1000); // Debounce API calls
        return () => clearTimeout(timer);

    }, [attendees, date, instance, accounts]);

    const handleGrantPermission = async () => {
        try {
            await getGraphToken(instance, accounts[0], true);
            setPermissionError(false);
            toast.success("Permissions granted. Checking availability...");
        } catch (e) {
            console.error("Permission grant failed", e);
        }
    };

    const handleCreateMeeting = async () => {
        if (!title.trim()) {
            toast.error("Meeting title is required");
            return;
        }

        // Block backdated meetings
        if (!initialEvent?.id && isBefore(startOfMinute(new Date(`${date}T${time}`)), startOfMinute(new Date()))) {
            toast.error("You cannot create a meeting in the past. Please select a future date and time.");
            return;
        }

        try {
            setIsCreating(true);
            const token = await getGraphToken(instance, accounts[0]);
            const { updateTeamsMeeting } = await import("@/api/graphAPI");

            const attendeeList = attendees.map(email => ({
                emailAddress: {
                    address: email.trim(),
                    name: email.trim()
                },
                type: "required"
            }));

            const event = {
                subject: title,
                body: {
                    contentType: "HTML",
                    content: description
                },
                start: {
                    dateTime: meetingStart.toISOString(),
                    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
                },
                end: {
                    dateTime: meetingEnd.toISOString(),
                    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
                },
                attendees: attendeeList,
                isOnlineMeeting: true,
                onlineMeetingProvider: "teamsForBusiness"
            };

            if (initialEvent?.id) {
                await updateTeamsMeeting(token, initialEvent.id, event);
                toast.success("Teams meeting updated successfully!");
            } else {
                const createdMeeting = await createTeamsMeeting(token, event);
                toast.success("Teams meeting created successfully!");

                // Auto create pending form if marked 
                if (isClientService && createdMeeting?.id) {
                    try {
                        const myEmail = accounts[0]?.username?.toLowerCase();
                        const externalAttendee = attendees.find((email) => email.toLowerCase() !== myEmail);

                        await createReportMutation.mutateAsync({
                            meetingId: createdMeeting.id,
                            meetingType: "CLIENT",
                            clientName: "",
                            clientEmail: externalAttendee || "",
                            status: "PENDING_DETAILS",
                            wantsReferral: true,
                        });
                    } catch (e) {
                        console.error("Failed to pre-classify meeting", e);
                    }
                }
            }

            // Immediately tell Calendar to refresh without waiting for user action!
            window.dispatchEvent(new Event('meetingCreated'));
            closeModal();
        } catch (error) {
            console.error("Failed to save meeting", error);
            toast.error("Failed to save meeting");
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteMeeting = async () => {
        if (!initialEvent?.id) return;
        
        try {
            setIsDeleting(true);
            const token = await getGraphToken(instance, accounts[0]);
            await deleteTeamsMeeting(token, initialEvent.id);
            
            toast.success("Teams Meeting deleted successfully!");
            window.dispatchEvent(new Event('meetingCreated')); // Trigger a refresh
            closeModal();
        } catch (error: any) {
            console.error("Error deleting meeting:", error);
            toast.error(error.message || "Failed to delete meeting");
        } finally {
            setIsDeleting(false);
        }
    };

    // --- Scheduler Visuals ---
    // Generate hours 0-23
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
        <div className=" bg-white flex h-[700px] w-[1200px] max-w-[95vw] overflow-hidden rounded-2xl">
            {/* LEFT PANEL: Form */}
            <div className={`w-[400px] min-w-[400px] flex flex-col border-r border-gray-100 relative h-full ${loadingDetails ? 'opacity-50 pointer-events-none' : ''}`}>
                {loadingDetails && (
                    <div className="flex-1 flex items-center justify-center p-8"><CustomSpinner /></div>
                )}

                {/* Fixed Header */}
                <div className="px-6 pt-6 pb-4 border-b border-gray-100 bg-white z-10">
                    <h2 className="text-2xl font-bold text-[#1E293B] mb-1">Create Teams Meeting</h2>
                    <p className="text-sm text-gray-500">Enter the teams details to start a meeting</p>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
                    {/* Meeting Title */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Meeting Title*</label>
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter meeting title"
                            disabled={isReadOnly}
                            className="h-11 bg-white border-gray-200 rounded-xl px-4 text-sm focus-visible:ring-1 focus-visible:ring-[#73C14F] disabled:opacity-70 disabled:bg-gray-50"
                        />
                    </div>

                    {/* Date and Start Time */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-[#1E293B]">Date*</label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button disabled={isReadOnly} variant="outline" className={cn("w-full h-11 justify-start text-left font-normal bg-white border-gray-200 rounded-xl text-sm focus-visible:ring-1 focus-visible:ring-[#73C14F] hover:bg-gray-50", isReadOnly && "opacity-70 bg-gray-50")}>
                                        <CalendarIcon className="mr-2 h-4 w-4 text-gray-500" />
                                        {date ? format(parseISO(date), "PPP") : <span className="text-gray-400">Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 z-[200]">
                                    <ShadcnCalendar
                                        mode="single"
                                        selected={parseISO(date)}
                                        onSelect={(d) => d && setDate(format(d, "yyyy-MM-dd"))}
                                        disabled={(d) => isBefore(d, startOfDay(new Date()))}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-[#1E293B]">Start Time*</label>
                            <Select value={time} onValueChange={setTime} disabled={isReadOnly}>
                                <SelectTrigger className="w-full h-11 bg-white border-gray-200 rounded-xl text-sm focus:ring-1 focus:ring-[#73C14F] hover:bg-gray-50 disabled:opacity-70 disabled:bg-gray-50">
                                    <div className="flex items-center">
                                        <Clock size={16} className="text-gray-500 mr-2" />
                                        <SelectValue placeholder="Select time" />
                                    </div>
                                </SelectTrigger>
                                <SelectContent className="max-h-[250px] z-[200]">
                                    {timeOptions.map((opt) => {
                                        const optDt = new Date(`${date}T${opt.value}`);
                                        const isPast = isToday && isBefore(startOfMinute(optDt), startOfMinute(now));
                                        return (
                                            <SelectItem
                                                key={opt.value}
                                                value={opt.value}
                                                disabled={isPast}
                                                className={isPast ? "opacity-35 line-through" : ""}
                                            >
                                                {opt.display}{isPast ? " (past)" : ""}
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Past date/time warning */}
                    {!initialEvent?.id && isPastDateTime && (
                        <div className="flex items-center gap-2 text-xs font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">
                            <span className="text-base leading-none">⚠️</span>
                            Selected date &amp; time is in the past. Please choose a future time.
                        </div>
                    )}

                    {/* Duration */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Duration*</label>
                        <Select value={duration} onValueChange={setDuration} disabled={isReadOnly}>
                            <SelectTrigger className="h-11 bg-white border-gray-200 rounded-xl px-4 text-sm focus:ring-1 focus:ring-[#73C14F] disabled:opacity-70 disabled:bg-gray-50">
                                <SelectValue placeholder="Select duration" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-gray-100">
                                <SelectItem value="30">30 minutes</SelectItem>
                                <SelectItem value="60">1 hour</SelectItem>
                                <SelectItem value="90">1.5 hours</SelectItem>
                                <SelectItem value="120">2 hours</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Attendees */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Attendees</label>
                        <div className={cn(isReadOnly && "opacity-70 pointer-events-none")}>
                            <AttendeeSelector
                                value={attendees}
                                onChange={setAttendees}
                            />
                        </div>
                    </div>

                    {/* Checkbox for pre-classification */}
                    {!initialEvent?.id && (
                        <div className="flex flex-row items-center space-x-3 space-y-0 p-4 border border-gray-200 rounded-xl bg-gray-50/50 my-2">
                            <Checkbox 
                                id="clientService" 
                                checked={isClientService} 
                                onCheckedChange={(c) => setIsClientService(c as boolean)} 
                            />
                            <div className="space-y-1 leading-none">
                                <label htmlFor="clientService" className="text-sm font-bold text-[#1E293B] cursor-pointer">
                                    Is this a client meeting for services?
                                </label>
                                <p className="text-xs text-gray-500">Checking this automatically classifies it as a Client Meeting format.</p>
                            </div>
                        </div>
                    )}

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-[#1E293B]">Description</label>
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Meeting agenda..."
                            disabled={isReadOnly}
                            className="min-h-[100px] bg-white border-gray-200 rounded-xl p-4 text-sm focus-visible:ring-1 focus-visible:ring-[#73C14F] resize-none disabled:opacity-70 disabled:bg-gray-50"
                        />
                    </div>
                </div>

                {/* Fixed Footer */}
                <div className="flex items-center justify-between gap-2 p-4 border-t border-gray-100 bg-white z-10 w-full">
                    <div>
                        {initialEvent?.id && !isReadOnly && (
                            <Button
                                variant="ghost"
                                onClick={handleDeleteMeeting}
                                disabled={isDeleting || isCreating}
                                className="h-11 px-3 rounded-xl text-red-500 font-bold hover:bg-red-50 hover:text-red-600 gap-2 shrink-0"
                            >
                                <Trash2 size={18} />
                                {isDeleting ? "Deleting..." : "Delete"}
                            </Button>
                        )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            onClick={closeModal}
                            className="h-11 px-4 rounded-xl text-gray-600 font-bold hover:bg-gray-50 border border-gray-100 shrink-0"
                        >
                            {isReadOnly ? "Close" : "Cancel"}
                        </Button>
                        {!isReadOnly && (
                            <Button
                                className="h-11 px-4 bg-linear-to-r from-[#73C14F] to-[#00A99D] text-white hover:opacity-90 gap-2 font-bold rounded-xl shadow-md border-none shrink-0"
                                onClick={handleCreateMeeting}
                                disabled={isCreating || isDeleting}
                            >
                                <Video size={18} />
                                <span className="truncate max-w-[120px]">
                                    {initialEvent?.id ? (isCreating ? "Updating..." : "Update") : (isCreating ? "Creating..." : "Create")}
                                </span>
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* RIGHT PANEL: Scheduler */}
            <div className="flex-1 bg-white flex flex-col overflow-hidden border-l border-gray-100">
                {/* Header */}
                <div className=" h-14 border-b border-gray-100 flex items-center justify-between px-4 bg-gray-50/30">
                    <div className="flex items-center gap-2 text-[#1E293B] font-bold text-sm">
                        <CalendarIcon size={14} />
                        <span>{format(new Date(date), "EEE, MMM d")}</span>
                    </div>
                    {isChecking && <span className="text-xs text-blue-500 flex items-center gap-1"><></> Parsing...</span>}
                    {permissionError && (
                        <Button
                            variant="link"
                            className="text-[10px] text-red-500 h-auto p-0"
                            onClick={handleGrantPermission}
                        >
                            ⚠ Permission Needed
                        </Button>
                    )}
                </div>

                {/* Timeline Grid */}
                <div className="flex-1 overflow-y-auto relative custom-scrollbar">
                    <div className="relative min-h-[1200px] w-full flex">
                        {/* Time Labels */}
                        <div className="w-12 flex-shrink-0 border-r border-gray-100 bg-white">
                            {hours.map(h => (
                                <div key={h} className="h-[50px] text-[10px] text-gray-400 text-center pt-2 border-b border-gray-50">
                                    {h === 0 ? "12A" : h < 12 ? `${h}A` : h === 12 ? "12P" : `${h - 12}P`}
                                </div>
                            ))}
                        </div>

                        {/* Schedule Lanes - Light Green Background implies Free */}
                        <div className="flex-1 relative bg-emerald-50/30">
                            {/* Grid Lines */}
                            {hours.map(h => (
                                <div key={h} className="h-[50px] border-b border-gray-100/50 w-full" />
                            ))}

                            {/* Proposed Meeting Block */}
                            {(() => {
                                const startMin = meetingStart.getHours() * 60 + meetingStart.getMinutes();
                                const durationMin = parseInt(duration);
                                const top = (startMin / 60) * 50;
                                const height = (durationMin / 60) * 50;

                                return (
                                    <div
                                        className="absolute left-1 right-1 bg-green-500/90 rounded-sm text-white text-[10px] px-2 py-0.5 z-20 shadow-lg border border-green-400 ring-2 ring-green-600/20 overflow-hidden flex flex-col justify-center"
                                        style={{ top: `${top}px`, height: `${height}px` }}
                                    >
                                        {durationMin <= 30 ? (
                                            <div className="flex items-center gap-1.5 w-full">
                                                <span className="font-bold shrink-0">Proposed:</span>
                                                <span className="font-medium opacity-90 truncate leading-tight">
                                                    {format(meetingStart, "h:mm a")} - {format(meetingEnd, "h:mm a")}
                                                </span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="font-bold truncate leading-tight">Proposed Time</div>
                                                <div className="font-medium opacity-90 truncate leading-tight mt-px">
                                                    {format(meetingStart, "h:mm a")} - {format(meetingEnd, "h:mm a")}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )
                            })()}

                            {availability.map((sched) => {
                                const isMe = sched.scheduleId === accounts[0]?.username;
                                const baseColor = isMe ? "bg-blue-100 border-blue-300 text-blue-700" : "bg-red-100 border-red-300 text-red-700";

                                // Format name from email (e.g. john.doe@... -> John Doe)
                                const rawName = sched.scheduleId.split('@')[0];
                                const formattedName = rawName.split('.').map((n: string) => n.charAt(0).toUpperCase() + n.slice(1)).join(' ');
                                const displayName = isMe ? "Me" : formattedName;

                                return sched.scheduleItems?.map((item: any, i: number) => {
                                    if (item.status === 'free') return null;
                                    const itemStart = new Date(item.start.dateTime + 'Z');
                                    if (!isSameDay(itemStart, new Date(date))) return null;

                                    const startMin = itemStart.getHours() * 60 + itemStart.getMinutes();
                                    const endMin = differenceInMinutes(new Date(item.end.dateTime + 'Z'), itemStart) + startMin;

                                    const top = (startMin / 60) * 50;
                                    const height = ((endMin - startMin) / 60) * 50;

                                    return (
                                        <div
                                            key={`${sched.scheduleId}-${i}`}
                                            className={`absolute left-2 right-4 rounded-md border-l-4 text-xs p-1.5 z-10 flex flex-col shadow-xs overflow-hidden ${baseColor}`}
                                            style={{ top: `${top}px`, height: `${height}px` }}
                                        >
                                            <div className="font-bold text-[10px] uppercase opacity-70 mb-0.5 truncate">
                                                {displayName}
                                            </div>
                                            <div className="font-bold truncate leading-tight">
                                                {item.subject || "Busy"}
                                            </div>
                                            <div className="text-[10px] opacity-80 pt-0.5">
                                                {format(itemStart, "h:mm a")} - {format(addMinutes(itemStart, differenceInMinutes(new Date(item.end.dateTime + 'Z'), itemStart)), "h:mm a")}
                                            </div>
                                        </div>
                                    )
                                })
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
