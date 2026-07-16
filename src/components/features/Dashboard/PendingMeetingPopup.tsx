import { useState, useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { getCalendarEvents, getGraphToken } from "@/api/graphAPI";
import { useGetMyMeetingReportsQuery } from "@/hooks/queries/meetingQueries";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, X } from "lucide-react";

export function PendingMeetingPopup() {
    const { instance, accounts } = useMsal();
    const navigate = useNavigate();
    
    const [events, setEvents] = useState<any[]>([]);
    const [dismissed, setDismissed] = useState(false);
    const { data: myReports } = useGetMyMeetingReportsQuery({ limit: 1000 } as any);

    useEffect(() => {
        const fetchEvents = async () => {
            if (accounts.length > 0) {
                try {
                    const token = await getGraphToken(instance, accounts[0]);
                    
                    const today = new Date();
                    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

                    const data = await getCalendarEvents(token, startOfMonth, endOfMonth);
                    if (data && data.value) {
                        setEvents(data.value);
                    }
                } catch (error) {
                    console.error("Failed to fetch calendar events locally", error);
                }
            }
        };
        fetchEvents();
    }, [instance, accounts]);

    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);
    const todayBoundary = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

    const pendingForms = events.filter(event => {
        if (event.isCancelled) return false;

        // const userEmail = accounts[0]?.username?.toLowerCase();
        // const organizerEmail = event.organizer?.emailAddress?.address?.toLowerCase();
        
        // Comment out organizer check to match loose organizer check in Calendar.tsx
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

    if (pendingForms.length === 0 || dismissed) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 flex overflow-hidden max-w-[420px] w-full relative animate-in zoom-in-95 duration-200">
                {/* Accent indicator strip */}
                <div className="w-4 bg-[#F5A623] shrink-0" />
                
                <div className="p-8 flex flex-col items-center text-center w-full relative">
                    <button 
                        onClick={() => setDismissed(true)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={16} />
                    </button>
                    
                    <div className="flex items-center gap-3 mb-2">
                        <AlertTriangle className="text-[#F5A623] fill-[#F5A623]/20" size={28} />
                        <h2 className="text-xl font-bold text-[#1E293B]">Is there a referral opportunity?</h2>
                    </div>
                    
                    <p className="text-gray-500 text-sm mb-8 mt-2">
                        You have {pendingForms.length} pending form{pendingForms.length !== 1 ? 's' : ''}. Please complete them
                    </p>
                    
                    <div className="flex w-full gap-3">
                        <Button 
                            onClick={() => navigate("/calendar")}
                            className="flex-1 overflow-hidden h-10 bg-[#2B87C2] hover:bg-[#2170a3] text-white font-bold"
                        >
                            View Forms
                        </Button>
                        <Button 
                            variant="outline" 
                            onClick={() => setDismissed(true)}
                            className="flex-1 h-10 border-gray-200 text-gray-600 hover:bg-gray-50 font-bold"
                        >
                            Dismiss
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
