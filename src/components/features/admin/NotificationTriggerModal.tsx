import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Info } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { createNotificationTrigger, updateNotificationTrigger } from "@/api/notificationTriggerAPI";
import { EVENTS } from "@/constants/emailTriggerConstants"; 
import { RecipientSelect } from "./RecipientSelect"; // We will export this from EmailTriggers.tsx

interface NotificationTriggerModalProps {
    isOpen: boolean;
    onClose: () => void;
    triggerData?: any; // If undefined, we are creating
    onSuccess: () => void;
}

type DateRange = {
    from: Date | undefined;
    to?: Date | undefined;
};

const SECTIONS = ["Calendar", "Referrals", "Staff", "Support"];
const FREQUENCIES = [
    { value: "none", label: "None (Event Driven)" },
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "custom", label: "Custom (Date Range)" },
    { value: "advanced", label: "Advanced (Recurring)" },
];

export default function NotificationTriggerModal({ isOpen, onClose, triggerData, onSuccess }: NotificationTriggerModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    
    // Form state
    const [section, setSection] = useState("Referrals");
    const [triggerName, setTriggerName] = useState("");
    const [eventId, setEventId] = useState("");
    const [notificationTitle, setNotificationTitle] = useState("");
    const [notificationMessage, setNotificationMessage] = useState("");
    const [actionUrl, setActionUrl] = useState("/referrals");
    
    const [triggerType, setTriggerType] = useState("event_driven");
    const [timeOfTrigger, setTimeOfTrigger] = useState("");
    const [frequency, setFrequency] = useState("none");
    const [customDateRange, setCustomDateRange] = useState<DateRange | undefined>(undefined);
    
    // Advanced recurrence state
    const [intervalValue, setIntervalValue] = useState("1");
    const [intervalUnit, setIntervalUnit] = useState("hours");
    const [maxExecutions, setMaxExecutions] = useState("");

    const [triggeredTo, setTriggeredTo] = useState<string[]>([]);
    const [isActive, setIsActive] = useState(true);

    useEffect(() => {
        if (triggerData) {
            setSection(triggerData.section || "Referrals");
            setTriggerName(triggerData.triggerName || "");
            setEventId(triggerData.eventId || "");
            setNotificationTitle(triggerData.notificationTitle || "");
            setNotificationMessage(triggerData.notificationMessage || "");
            setActionUrl(triggerData.actionUrl || "/referrals");
            
            setTriggerType(triggerData.triggerType || "event_driven");
            setTimeOfTrigger(triggerData.timeOfTrigger || "");
            setFrequency(triggerData.frequency || "none");
            setCustomDateRange(triggerData.templateData?.customDateRange ? {
                from: new Date(triggerData.templateData.customDateRange.from),
                to: triggerData.templateData.customDateRange.to ? new Date(triggerData.templateData.customDateRange.to) : undefined
            } : undefined);
            
            if (triggerData.templateData?.recurrenceRule) {
                setIntervalValue(triggerData.templateData.recurrenceRule.intervalValue?.toString() || "1");
                setIntervalUnit(triggerData.templateData.recurrenceRule.intervalUnit || "hours");
            }
            setMaxExecutions(triggerData.maxExecutions?.toString() || "");
            
            setTriggeredTo(triggerData.triggeredTo || []);
            setIsActive(triggerData.isActive ?? true);
        } else {
            setSection("Referrals");
            setTriggerName("");
            setEventId("");
            setNotificationTitle("");
            setNotificationMessage("");
            setActionUrl("/referrals");
            
            setTriggerType("event_driven");
            setTimeOfTrigger("");
            setFrequency("none");
            setCustomDateRange(undefined);
            setIntervalValue("1");
            setIntervalUnit("hours");
            setMaxExecutions("");
            setTriggeredTo([]);
            setIsActive(true);
        }
    }, [triggerData, isOpen]);

    const SUPPORTED_VARIABLES = [
        { name: "First Name", label: "Recipient First Name" },
        { name: "Client Name", label: "Client Name" },
        { name: "Referrer Name", label: "Referrer Name" },
        { name: "Assignee Name", label: "Assignee Name" },
        { name: "Division", label: "Recipient's Department" },
        { name: "N", label: "Task/Form Count" },
    ];

    const insertVariable = (variableName: string, targetField: "title" | "message") => {
        const value = targetField === "title" ? notificationTitle : notificationMessage;
        const setter = targetField === "title" ? setNotificationTitle : setNotificationMessage;
        
        const inputElement = document.getElementById(
            targetField === "title" ? "notification-title-input" : "notification-message-input"
        ) as HTMLInputElement | HTMLTextAreaElement;
        
        if (inputElement) {
            const start = inputElement.selectionStart || 0;
            const end = inputElement.selectionEnd || 0;
            const textBefore = value.substring(0, start);
            const textAfter = value.substring(end);
            setter(textBefore + `[${variableName}]` + textAfter);
            
            setTimeout(() => {
                inputElement.focus();
                const newCursorPos = start + variableName.length + 2;
                inputElement.setSelectionRange(newCursorPos, newCursorPos);
            }, 0);
        } else {
            setter(prev => prev + `[${variableName}]`);
        }
    };

    const handleSubmit = async () => {
        if (!triggerName || !eventId || !notificationTitle || !notificationMessage || triggeredTo.length === 0) {
            toast.error("Please fill out the required fields (Name, Event, Title, Message, Recipient).");
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                section,
                triggerName,
                eventId,
                notificationTitle,
                notificationMessage,
                actionUrl,
                triggerType,
                timeOfTrigger: timeOfTrigger || null,
                frequency,
                triggeredTo,
                isActive,
                maxExecutions: maxExecutions ? parseInt(maxExecutions) : null,
                templateData: {
                    ...(triggerData?.templateData || {}),
                    timezoneOffset: new Date().getTimezoneOffset(),
                    customDateRange: (frequency === "custom" || frequency === "advanced") && customDateRange ? {
                        from: customDateRange.from ? format(customDateRange.from, 'yyyy-MM-dd') : null,
                        to: customDateRange.to ? format(customDateRange.to, 'yyyy-MM-dd') : null
                    } : null,
                    recurrenceRule: frequency === "advanced" ? {
                        intervalValue: parseInt(intervalValue),
                        intervalUnit: intervalUnit
                    } : null
                }
            };

            if (triggerData?.id) {
                const res = await updateNotificationTrigger(triggerData.id, payload);
                if (!res.ok) throw new Error("Failed to update trigger");
                toast.success("Trigger updated successfully!");
            } else {
                const res = await createNotificationTrigger(payload);
                if (!res.ok) throw new Error("Failed to create trigger");
                toast.success("Trigger created successfully!");
            }

            onSuccess();
            onClose();
        } catch (error: any) {
            console.error("Failed to save notification trigger", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[600px] bg-white rounded-3xl overflow-hidden border-none shadow-2xl p-0">
                <DialogHeader className="bg-gray-50/50 px-8 py-6 border-b border-gray-100">
                    <DialogTitle className="text-xl font-bold text-[#1E293B]">
                        {triggerData ? "Edit Automated Trigger" : "Create Automated Trigger"}
                    </DialogTitle>
                </DialogHeader>

                <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Section</label>
                            <Select value={section} onValueChange={setSection}>
                                <SelectTrigger className="h-11 rounded-xl bg-gray-50/50 border-gray-200">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {SECTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Trigger Name</label>
                            <Input 
                                placeholder="e.g. Weekly compliance digest" 
                                value={triggerName} 
                                onChange={(e) => setTriggerName(e.target.value)}
                                className="h-11 rounded-xl bg-gray-50/50 border-gray-200"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Event / Trigger Point</label>
                        <Select value={eventId} onValueChange={setEventId}>
                            <SelectTrigger className="h-11 rounded-xl bg-gray-50/50 border-gray-200">
                                <SelectValue placeholder="Select an event..." />
                            </SelectTrigger>
                            <SelectContent>
                                {EVENTS.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <div className="flex items-center gap-1">
                                <label className="text-sm font-semibold text-gray-700">Notification Title</label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <button type="button" className="text-gray-400 hover:text-gray-600 transition-colors">
                                            <Info className="w-3.5 h-3.5" />
                                        </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-80 p-4 bg-white rounded-xl shadow-lg border border-gray-100 z-50">
                                        <h4 className="font-semibold text-sm text-[#1E293B] mb-2">Title Variables Info</h4>
                                        <p className="text-xs text-gray-500 mb-2">
                                            You can insert dynamic variables in the title. They will be replaced automatically:
                                        </p>
                                        <ul className="space-y-1.5 text-xs text-gray-600">
                                            <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[First Name]</code> - Recipient's first name</li>
                                            <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[Client Name]</code> - Full name of the client</li>
                                            <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[Assignee Name]</code> - Assigned staff member</li>
                                        </ul>
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <Input 
                                id="notification-title-input"
                                placeholder="e.g. New Referral" 
                                value={notificationTitle} 
                                onChange={(e) => setNotificationTitle(e.target.value)}
                                className="h-11 rounded-xl bg-gray-50/50 border-gray-200"
                            />
                            <div className="flex flex-wrap gap-1 mt-1.5">
                                {SUPPORTED_VARIABLES.slice(0, 3).map(v => (
                                    <button
                                        key={v.name}
                                        type="button"
                                        onClick={() => insertVariable(v.name, "title")}
                                        className="text-[10px] font-medium bg-gray-100 hover:bg-[#2B87C2]/10 hover:text-[#2B87C2] text-gray-600 px-2 py-0.5 rounded-full border border-gray-200 transition-colors"
                                    >
                                        +{v.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Action URL</label>
                            <Input 
                                placeholder="e.g. /referrals" 
                                value={actionUrl} 
                                onChange={(e) => setActionUrl(e.target.value)}
                                className="h-11 rounded-xl bg-gray-50/50 border-gray-200"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center gap-1">
                            <label className="text-sm font-semibold text-gray-700">Notification Message</label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <button type="button" className="text-gray-400 hover:text-gray-600 transition-colors">
                                        <Info className="w-3.5 h-3.5" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80 p-4 bg-white rounded-xl shadow-lg border border-gray-100 z-50">
                                    <h4 className="font-semibold text-sm text-[#1E293B] mb-2">Message Variables Info</h4>
                                    <p className="text-xs text-gray-500 mb-2">
                                        Use square brackets to inject dynamic variables into your notification message:
                                    </p>
                                    <ul className="space-y-1.5 text-xs text-gray-600">
                                        <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[First Name]</code> - First name of recipient</li>
                                        <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[Client Name]</code> - Full name of the client</li>
                                        <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[Referrer Name]</code> - Referral creator name</li>
                                        <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[Assignee Name]</code> - Assigned staff member</li>
                                        <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[Division]</code> - Recipient's department</li>
                                        <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[#2B87C2]">[N]</code> - Task / Form count (for digests)</li>
                                    </ul>
                                </PopoverContent>
                            </Popover>
                        </div>
                        <Input 
                            id="notification-message-input"
                            placeholder="e.g. You have a new referral from [First Name]" 
                            value={notificationMessage} 
                            onChange={(e) => setNotificationMessage(e.target.value)}
                            className="h-11 rounded-xl bg-gray-50/50 border-gray-200"
                        />
                        <div className="flex flex-wrap gap-1 mt-1.5">
                            <span className="text-[10px] text-gray-400 self-center mr-1">Click to insert:</span>
                            {SUPPORTED_VARIABLES.map(v => (
                                <button
                                    key={v.name}
                                    type="button"
                                    onClick={() => insertVariable(v.name, "message")}
                                    className="text-[10px] font-medium bg-gray-100 hover:bg-[#2B87C2]/10 hover:text-[#2B87C2] text-gray-600 px-2 py-0.5 rounded-full border border-gray-200 transition-colors"
                                    title={v.label}
                                >
                                    +{v.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Recipient(s)</label>
                        <RecipientSelect 
                            value={triggeredTo}
                            onChange={setTriggeredTo}
                        />
                    </div>

                    <div className="h-px w-full bg-gray-100" />

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Trigger Type</label>
                            <Select value={triggerType} onValueChange={setTriggerType}>
                                <SelectTrigger className="h-11 rounded-xl bg-gray-50/50 border-gray-200">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="event_driven">Event Driven (Instant)</SelectItem>
                                    <SelectItem value="time_driven">Time Driven (Scheduled)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Trigger Status</label>
                            <Select value={isActive ? "active" : "inactive"} onValueChange={(val) => setIsActive(val === "active")}>
                                <SelectTrigger className="h-11 rounded-xl bg-gray-50/50 border-gray-200">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {triggerType === "time_driven" && (
                            <>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Frequency</label>
                                    <Select value={frequency} onValueChange={setFrequency}>
                                        <SelectTrigger className="h-11 rounded-xl bg-gray-50/50 border-gray-200">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {FREQUENCIES.filter(f => f.value !== "none").map(f => (
                                                <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {(frequency === "custom" || frequency === "advanced") && (
                                    <div className="space-y-2 col-span-2">
                                        <label className="text-sm font-semibold text-gray-700">
                                            {frequency === "advanced" ? "Active Date Range (Optional)" : "Custom Date Range"}
                                        </label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    id="date"
                                                    variant={"outline"}
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal h-11 rounded-xl bg-gray-50/50 border-gray-200",
                                                        !customDateRange && "text-muted-foreground"
                                                    )}
                                                >
                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                    {customDateRange?.from ? (
                                                        customDateRange.to ? (
                                                            <>
                                                                {format(customDateRange.from, "LLL dd, y")} -{" "}
                                                                {format(customDateRange.to, "LLL dd, y")}
                                                            </>
                                                        ) : (
                                                            format(customDateRange.from, "LLL dd, y")
                                                        )
                                                    ) : (
                                                        <span>Pick a date range</span>
                                                    )}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    initialFocus
                                                    mode="range"
                                                    defaultMonth={customDateRange?.from}
                                                    selected={customDateRange}
                                                    onSelect={setCustomDateRange}
                                                    numberOfMonths={2}
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                )}

                                {frequency === "advanced" && (
                                    <div className="col-span-2 grid grid-cols-3 gap-4 bg-[#2B87C2]/5 p-4 rounded-xl border border-[#2B87C2]/20">
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Repeat Every</label>
                                            <Input 
                                                type="number"
                                                min="1"
                                                value={intervalValue} 
                                                onChange={(e) => setIntervalValue(e.target.value)}
                                                className="h-11 rounded-xl bg-white border-gray-200"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Unit</label>
                                            <Select value={intervalUnit} onValueChange={setIntervalUnit}>
                                                <SelectTrigger className="h-11 rounded-xl bg-white border-gray-200">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="hours">Hours</SelectItem>
                                                    <SelectItem value="days">Days</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Max Repeats (Optional)</label>
                                            <Input 
                                                type="number"
                                                min="1"
                                                placeholder="e.g. 4"
                                                value={maxExecutions} 
                                                onChange={(e) => setMaxExecutions(e.target.value)}
                                                className="h-11 rounded-xl bg-white border-gray-200"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Time of Trigger (HH:MM)</label>
                                    <Input 
                                        type="time"
                                        value={timeOfTrigger} 
                                        onChange={(e) => setTimeOfTrigger(e.target.value)}
                                        className="h-11 rounded-xl bg-gray-50/50 border-gray-200"
                                    />
                                </div>
                            </>
                        )}
                    </div>
                    
                </div>

                <div className="p-6 bg-gray-50/50 border-t border-gray-100 flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose} className="rounded-xl border-gray-200 hover:bg-gray-100 h-11 px-6">
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="bg-linear-to-r from-[#2B87C2] to-[#73C14F] text-white hover:opacity-90 rounded-xl h-11 px-8 shadow-md"
                    >
                        {isLoading ? "Saving..." : "Save Trigger"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
