import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { createEmailTrigger, updateEmailTrigger } from "@/api/emailTriggerAPI";
import { TEMPLATES } from "@/constants/emailTriggerConstants"; 
import { RecipientSelect } from "./RecipientSelect"; // We will export this from EmailTriggers.tsx

interface EmailTriggerModalProps {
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

export default function EmailTriggerModal({ isOpen, onClose, triggerData, onSuccess }: EmailTriggerModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    
    // Form state
    const [section, setSection] = useState("Referrals");
    const [triggerName, setTriggerName] = useState("");
    const [templateId, setTemplateId] = useState("");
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
            setTemplateId(triggerData.templateId || "");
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
            setTemplateId("");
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

    const handleSubmit = async () => {
        if (!triggerName || !templateId || triggeredTo.length === 0) {
            toast.error("Please fill out the required fields (Name, Template, Recipient).");
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                section,
                triggerName,
                templateId,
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
                const res = await updateEmailTrigger(triggerData.id, payload);
                if (!res.ok) throw new Error("Failed to update trigger");
                toast.success("Trigger updated successfully!");
            } else {
                const res = await createEmailTrigger(payload);
                if (!res.ok) throw new Error("Failed to create trigger");
                toast.success("Trigger created successfully!");
            }

            onSuccess();
            onClose();
        } catch (error: any) {
            console.error("Failed to save email trigger", error);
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
                        <label className="text-sm font-semibold text-gray-700">Email Template</label>
                        <Select value={templateId} onValueChange={setTemplateId}>
                            <SelectTrigger className="h-11 rounded-xl bg-gray-50/50 border-gray-200">
                                <SelectValue placeholder="Select a template..." />
                            </SelectTrigger>
                            <SelectContent>
                                {TEMPLATES.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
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
