import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
    Plus,
    ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { openModal } from "@/stores/modalStore";
import { CreateMeetingModal } from "@/components/features/Calendar/CreateMeetingModal";
import { ViewMeetingsModal } from "@/components/features/Calendar/ViewMeetingsModal";
import { TeamPendingFormsModal } from "@/components/features/Calendar/Modals/TeamPendingFormsModal";
import { Calendar as ShadcnCalendar } from "@/components/ui/calendar";
import { useMsal } from "@azure/msal-react";
import { getCalendarEvents, getGraphToken } from "@/api/graphAPI";
import { useGetMyMeetingReportsQuery } from "@/hooks/queries/meetingQueries";
import { ClientMeetingModal } from "@/components/features/Calendar/Modals/ClientMeetingModal";
import { NonClientMeetingModal } from "@/components/features/Calendar/Modals/NonClientMeetingModal";
import { Clock } from "lucide-react";
import { useAuthStore } from "@/stores/auth";

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export default function Calendar() {
    const { instance, accounts, inProgress } = useMsal();
    const { currentUser } = useAuthStore();
    // Default to current date
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [events, setEvents] = useState<any[]>([]);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const [showSidebar, setShowSidebar] = useState(searchParams.get("pending") === "true");

    // Clear the pending URL param when closing the sidebar or after initial load if needed
    useEffect(() => {
        if (!showSidebar && searchParams.has("pending")) {
            searchParams.delete("pending");
            setSearchParams(searchParams, { replace: true });
        }
    }, [showSidebar, searchParams, setSearchParams]);

    const { data: myReports, refetch: refetchReports } = useGetMyMeetingReportsQuery({ limit: 1000 } as any);

    const fetchEvents = async (showRefreshState = false) => {
        if (showRefreshState) setIsRefreshing(true);
        try {
            let activeAccount = accounts[0];
            
            // If MSAL accounts array is empty (lost state or cache expired)
            if (!activeAccount) {
                console.log("No MSAL accounts found, attempting silent/popup login to retrieve graph token");
                try {
                    const res = await instance.loginPopup({ scopes: ["Calendars.Read", "Calendars.ReadWrite", "User.Read"]});
                    if (res && res.account) {
                        activeAccount = res.account;
                        instance.setActiveAccount(res.account);
                    } else {
                        throw new Error("Login generated no account details");
                    }
                } catch (loginErr) {
                    console.error("Failed to re-authenticate MSAL context:", loginErr);
                    return; // Exit if user cancels or it fails
                }
            }

            const token = await getGraphToken(instance, activeAccount);
            // Fetch for the whole month, plus ample padding for edge weeks and pending forms computation
            const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 15);
            const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 15);

            const data = await getCalendarEvents(token, startOfMonth, endOfMonth);
            if (data && data.value) {
                setEvents(data.value.filter((event: any) => !event.isCancelled));
            } else {
                console.warn("No events retrieved or invalid response structure", data);
            }
        } catch (error) {
            console.error("Failed to fetch calendar events", error);
        } finally {
            if (showRefreshState) setIsRefreshing(false);
        }
    };

    const handleRefresh = async () => {
        await refetchReports();
        await fetchEvents(true);
    };

    useEffect(() => {
        if (inProgress === "none") {
            fetchEvents();
        }
    }, [instance, accounts, currentMonth, inProgress]);

    useEffect(() => {
        const handleMeetingCreated = () => {
            handleRefresh();
        };

        window.addEventListener('meetingCreated', handleMeetingCreated);
        return () => window.removeEventListener('meetingCreated', handleMeetingCreated);
    }, [instance, accounts, currentMonth]);

    // Generate days for the current month view
    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday

        const days: (number | null)[] = [];

        // Add empty slots for days before the first day of the month
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(null);
        }

        // Add days of the month
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(i);
        }

        return days;
    };

    const days = getDaysInMonth(currentMonth);

    const handleAddTeamMeeting = () => {
        openModal(<CreateMeetingModal />, "", "", "1200px");
    };

    // Filter events for a specific day
    const getEventsForDay = (day: number) => {
        return events.filter(event => {
            const eventDate = new Date(event.start.dateTime);
            return eventDate.getDate() === day &&
                eventDate.getMonth() === currentMonth.getMonth() &&
                eventDate.getFullYear() === currentMonth.getFullYear();
        });
    };

    // Calculate Pending Forms: meetings from today up to next 7 days that don't have a report
    const today = new Date();
    // const nextWeek = new Date();
    // nextWeek.setDate(today.getDate() + 7);
const todayBoundary = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
thirtyDaysAgo.setHours(0, 0, 0, 0);
    
    // Normalize today strictly to midnight for boundary calculation
    // const todayBoundary = new Date(today.setHours(0,0,0,0));

    const rawPendingForms = events.filter(event => {
        if (event.isCancelled) return false;

        const userEmail = accounts[0]?.username?.toLowerCase();
        const organizerEmail = event.organizer?.emailAddress?.address?.toLowerCase();
        
        // Loosen organizer check to allow meetings organized by others where user is an attendee 
        // to show up in pending forms if needed. Or just log it for debugging
        console.log("Found Event:", event.subject, "Organizer:", organizerEmail, "User:", userEmail, "Time:", event.start.dateTime);
        
        // if (organizerEmail && organizerEmail !== userEmail) return false;

        const eventTime = new Date(event.start.dateTime);
        const report = myReports?.data?.items?.find((r: any) => r.meetingId === event.id);

        const isPast = eventTime >= thirtyDaysAgo && eventTime <= todayBoundary;
        const isFuture = eventTime > todayBoundary;

        if (isPast) {
            return !report || report.status === "PENDING_DETAILS";
        } else if (isFuture) {
            return report?.status === "PENDING_DETAILS";
        }
        return false;
    });

    const pendingForms = Array.from(new Map(rawPendingForms.map(item => [item.id, item])).values());

    // Backend now syncs pending forms via MS Graph Webhooks
    return (
        <>
            <div className="flex bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex-1 min-h-0 m-2">
                {/* Sidebar */}
                <div className="w-[320px] border-r border-gray-100 flex flex-col shrink-0 relative">
                    <div className="p-6 pb-2">


                        {/* <Select defaultValue="all">
                        <SelectTrigger className="w-full h-11 bg-gray-50/50 border-gray-100 rounded-xl text-gray-600 focus:ring-1 focus:ring-[#73C14F]">
                            <SelectValue placeholder="All Calendar" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-gray-100">
                            <SelectItem value="all">All Calendar</SelectItem>
                            <SelectItem value="personal">Personal</SelectItem>
                            <SelectItem value="team">Team</SelectItem>
                        </SelectContent>
                    </Select> */}
                    </div>

                    <div className="flex-1 overflow-y-auto px-2 pb-6 space-y-2 custom-scrollbar overflow-x-hidden">
                        <ShadcnCalendar
                            mode="single"
                            month={currentMonth}
                            onMonthChange={setCurrentMonth}
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            className="w-full"
                            classNames={{
                                months: "w-full",
                                month: "w-full space-y-4",
                                caption: "flex justify-center pt-1 relative items-center px-10",
                                caption_label: "text-sm font-bold text-[#1E293B]",
                                nav: "space-x-1 flex items-center",
                                nav_button: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
                                table: "w-full border-collapse space-y-1",
                                head_row: "flex w-full justify-between",
                                head_cell: "text-gray-400 rounded-md w-8 font-medium text-[10px] uppercase",
                                row: "flex w-full mt-2 justify-between",
                                cell: "text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
                                day: cn(
                                    "h-8 w-8 p-0 font-medium aria-selected:opacity-100 hover:bg-gray-50 rounded-lg transition-colors text-gray-600"
                                ),
                                day_selected: "bg-[#73C14F]! text-white! hover:bg-[#73C14F]! hover:text-white! focus:bg-[#73C14F]! focus:text-white!",
                                day_today: "bg-gray-100 text-[#1E293B]",
                                day_outside: "text-gray-300 opacity-50",
                                day_disabled: "text-gray-300 opacity-50",
                            }}
                        />
                    </div>
                </div>

                {/* Main Calendar Content */}
                <div className="flex-1 flex flex-col bg-white min-w-0">
                    {/* Header */}
                    <div className="px-6 py-5 flex flex-col xl:flex-row items-start xl:items-center justify-between shrink-0 gap-4 border-b border-gray-100">
                        <div className="flex items-center gap-4 shrink-0">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-gray-50 text-gray-600 transition-colors">
                                <ArrowLeft size={20} />
                            </Button>
                            <h2 className="text-xl lg:text-2xl font-bold text-[#1E293B] whitespace-nowrap">
                                {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                            </h2>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto xl:justify-end">
                            {(currentUser?.isDepartmentHead || currentUser?.userRole === 'ADMIN' || currentUser?.userRole === 'SUPER_ADMIN') && (
                                <Button 
                                    variant="outline" 
                                    onClick={() => openModal(<TeamPendingFormsModal />, "", "", "1000px")}
                                    className="h-11 px-4 border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold rounded-xl"
                                >
                                    Team Summaries
                                </Button>
                            )}
                            <Button 
                                variant="outline" 
                                onClick={handleRefresh}
                                disabled={isRefreshing}
                                className="h-11 px-4 border-gray-200 hover:bg-gray-50 text-gray-600 font-bold rounded-xl"
                            >
                                {isRefreshing ? <Clock className="animate-spin mr-2 h-4 w-4" /> : "Refresh"}
                            </Button>
                            
                            {pendingForms.length > 0 && (
                                <Button 
                                    variant={showSidebar ? "secondary" : "outline"}
                                    onClick={() => setShowSidebar(!showSidebar)}
                                    className={cn(
                                        "h-11 px-4 font-bold rounded-xl gap-2",
                                        showSidebar 
                                            ? "bg-blue-50 text-blue-700 hover:bg-blue-100 border-none" 
                                            : "border-gray-200 hover:bg-gray-50 text-gray-600"
                                    )}
                                >
                                    <span className="flex items-center justify-center bg-blue-100 text-blue-700 min-w-[20px] h-5 rounded-full text-xs">
                                        {pendingForms.length}
                                    </span>
                                    Pending Forms
                                </Button>
                            )}

                            <Button
                                onClick={handleAddTeamMeeting}
                                className="h-11 bg-linear-to-r from-[#73C14F] to-[#00A99D] text-white hover:opacity-90 gap-2 font-bold px-6 rounded-xl shadow-md border-none transition-opacity">
                                <Plus size={18} />
                                Create Teams Meeting
                            </Button>
                        </div>
                    </div>

                    {/* Calendar Grid Header */}
                    <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/20" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                        {WEEKDAYS.map(day => (
                            <div key={day} className="py-3 text-center">
                                <span className="text-xs font-bold text-gray-400 tracking-wider">
                                    {day}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Calendar Grid Body */}
                    <div className="flex-1 grid grid-cols-7 border-l border-gray-50 overflow-y-auto" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridAutoRows: 'minmax(120px, 1fr)' }}>
                        {days.map((date, idx) => {
                            const dayEvents = date ? getEventsForDay(date) : [];
                            const isSelected = date === selectedDate?.getDate() && selectedDate?.getMonth() === currentMonth.getMonth();

                            return (
                                <div
                                    key={idx}
                                    onClick={() => {
                                        if (date) {
                                            const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date);
                                            setSelectedDate(clickedDate);
                                            openModal(<ViewMeetingsModal date={clickedDate} events={dayEvents} />, "", "", "600px");
                                        }
                                    }}
                                    className={cn(
                                        "border-r border-b border-gray-100 p-2 transition-colors relative min-h-[120px]",
                                        date ? "hover:bg-gray-50/50 cursor-pointer" : "bg-gray-50/10"
                                    )}
                                >
                                    {date && (
                                        <div className="flex flex-col h-full gap-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className={cn(
                                                    "text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full",
                                                    isSelected ? "bg-[#73C14F] text-white" : "text-gray-400"
                                                )}>
                                                    {date.toString().padStart(2, '0')}
                                                </span>
                                                <span className="text-[10px] text-gray-300 font-bold uppercase">{WEEKDAYS[idx % 7]}</span>
                                            </div>
                                            <div className="flex-1 space-y-1 overflow-hidden">
                                                {dayEvents.map((event, i) => {
                                                    const eventTime = new Date(event.start.dateTime);
                                                    return (
                                                        <div
                                                            key={i}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                openModal(<CreateMeetingModal initialEvent={event} />, "", "", "1200px");
                                                            }}
                                                            className="select-none text-[10px] bg-blue-100/80 hover:bg-blue-100 text-blue-700 p-1.5 rounded-md border-l-2 border-blue-500 shadow-sm transition-colors cursor-pointer group"
                                                        >
                                                            <div className="font-bold truncate leading-tight group-hover:underline">
                                                                {event.subject}
                                                            </div>
                                                            <div className="opacity-80 font-medium">
                                                                {eventTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                    {isSelected && (
                                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-[#2B87C2] to-[#73C14F]" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Pending Forms Sidebar (Drawer Mode) */}
                {showSidebar && (
                    <div className="w-[380px] bg-[#FAFAFA] border-l border-gray-100 p-6 flex flex-col shrink-0 animate-in slide-in-from-right-8 duration-300">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-[#1E293B]">Is there a referral<br/>opportunity?</h3>
                            <Button variant="ghost" size="icon" onClick={() => setShowSidebar(false)} className="h-8 w-8 text-gray-400 hover:text-gray-600">
                                <ArrowLeft size={16} className="rotate-180" />
                            </Button>
                        </div>

                    <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
                        {pendingForms.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center mt-10">No pending opportunities.</p>
                        ) : (
                            pendingForms.map(form => {
                                const formTime = new Date(form.start.dateTime);
                                const reportDetails = myReports?.data?.items?.find((r: any) => r.meetingId === form.id);
                                const isPreClassified = reportDetails?.status === "PENDING_DETAILS";

                                return (
                                    <div key={form.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-shadow relative">
                                        <div className="flex items-start gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
                                            <div>
                                                <h4 className="font-bold text-[#1E293B] leading-tight">{form.subject || "Unknown Client"}</h4>
                                                <p className="text-xs text-gray-400 mt-0.5 max-w-[200px] truncate">{form.subject}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 mb-4 bg-gray-50 w-fit px-3 py-1.5 rounded-lg">
                                            <Clock size={12} className="text-gray-500" />
                                            <span className="text-xs font-semibold text-gray-600">
                                                {formTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {formTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>

                                        {isPreClassified ? (
                                            <Button 
                                                onClick={() => openModal(<ClientMeetingModal meeting={form} existingReport={reportDetails} />, "", "", "800px")}
                                                className="w-full h-9 rounded-lg bg-[#73C14F] hover:bg-[#62a643] text-white font-bold text-xs shadow-sm"
                                            >
                                                Fill Meeting Details
                                            </Button>
                                        ) : (
                                            <div className="flex gap-2">
                                                <Button 
                                                    onClick={() => openModal(<ClientMeetingModal meeting={form} />, "", "", "800px")}
                                                    className="flex-1 h-9 rounded-lg bg-[#2B87C2] hover:bg-[#206f9f] text-white font-bold text-xs shadow-sm"
                                                >
                                                    Client Meeting
                                                </Button>
                                                <Button 
                                                    onClick={() => openModal(<NonClientMeetingModal meeting={form} />, "", "", "500px")}
                                                    variant="outline"
                                                    className="flex-1 h-9 rounded-lg border-gray-200 hover:bg-gray-50 text-gray-600 font-bold text-xs"
                                                >
                                                    Non-Client Meeting
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    </>
  );
}
