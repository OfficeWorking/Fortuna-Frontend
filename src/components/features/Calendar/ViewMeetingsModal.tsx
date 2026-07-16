import { format } from "date-fns";
import { Clock, Plus, Users, Calendar as CalendarIcon, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { openModal } from "@/stores/modalStore";
import { CreateMeetingModal } from "./CreateMeetingModal";

interface ViewMeetingsModalProps {
    date: Date;
    events: any[];
}

export function ViewMeetingsModal({ date, events }: ViewMeetingsModalProps) {
    const handleEventClick = (event: any) => {
        openModal(<CreateMeetingModal initialEvent={event} />, "", "", "1200px");
    };

    const handleCreateNew = () => {
        openModal(<CreateMeetingModal initialDate={date} />, "", "", "1200px");
    };

    // Sort events by start time
    const sortedEvents = [...events].sort((a, b) => {
        return new Date(a.start.dateTime).getTime() - new Date(b.start.dateTime).getTime();
    });

    return (
        <div className="flex flex-col h-full bg-white rounded-2xl w-full max-w-[600px] mx-auto overflow-hidden shadow-lg border border-gray-100">
            {/* Header */}
            <div className="bg-gray-50/50 p-6 border-b border-gray-100 flex items-center justify-between shrink-0">
                <div>
                    <h2 className="text-2xl font-bold text-[#1E293B] flex items-center gap-2">
                        <CalendarIcon className="text-[#2B87C2]" size={24} />
                        {format(date, "EEEE, MMMM do, yyyy")}
                    </h2>
                    <p className="text-gray-500 mt-1 text-sm">
                        {sortedEvents.length} event{sortedEvents.length !== 1 ? "s" : ""} scheduled for this day
                    </p>
                </div>
                <Button 
                    onClick={handleCreateNew}
                    className="h-10 bg-gradient-to-r from-[#73C14F] to-[#00A99D] text-white hover:opacity-90 gap-2 font-bold px-4 rounded-xl shadow-xs border-none transition-opacity"
                >
                    <Plus size={18} />
                    Create New
                </Button>
            </div>

            {/* Events List */}
            <div className="p-6 overflow-y-auto max-h-[500px] flex-1 bg-gray-50/10 custom-scrollbar">
                {sortedEvents.length === 0 ? (
                    <div className="h-full w-full flex flex-col items-center justify-center text-center py-16">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <CalendarIcon className="text-gray-400" size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-700">No Meetings</h3>
                        <p className="text-gray-400 text-sm mt-1 max-w-[250px]">
                            Looks like you have a clear schedule for the day!
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {sortedEvents.map((event, idx) => {
                            const startTime = new Date(event.start.dateTime);
                            const endTime = new Date(event.end.dateTime);
                            
                            // Check if meeting is online
                            const isOnline = event.isOnlineMeeting;

                            return (
                                <div 
                                    key={idx}
                                    onClick={() => handleEventClick(event)}
                                    className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group flex items-start gap-4 relative overflow-hidden"
                                >
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#2B87C2] to-[#73C14F] opacity-70" />
                                    
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <h4 className="font-bold text-[#1E293B] text-base truncate group-hover:text-[#2B87C2] transition-colors">
                                                {event.subject || "Untitled Meeting"}
                                            </h4>
                                            {isOnline && (
                                                <div className="bg-blue-50 text-blue-600 p-1 rounded-md">
                                                    <Video size={12} />
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                                            <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-md border border-gray-100">
                                                <Clock size={14} className="text-[#73C14F]" />
                                                <span className="font-semibold text-gray-700">
                                                    {format(startTime, "h:mm a")} - {format(endTime, "h:mm a")}
                                                </span>
                                            </div>
                                            
                                            {event.organizer?.emailAddress?.name && (
                                                <div className="flex items-center gap-1.5 text-gray-500">
                                                    <Users size={14} />
                                                    <span className="truncate max-w-[150px]">
                                                        {event.organizer.emailAddress.name}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="shrink-0 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button size="sm" variant="outline" className="h-8 border-gray-200 text-[#2B87C2] font-semibold hover:bg-blue-50">
                                            View / Edit
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
