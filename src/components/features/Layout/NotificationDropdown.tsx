import { useState } from "react";
import { Bell, CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNotifications } from "@/hooks/useNotifications";
import type { AppNotification } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router-dom";

export function NotificationDropdown() {
    const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    const handleNotificationClick = (notification: AppNotification) => {
        if (!notification.isRead) {
            markAsRead(notification.id);
        }
        
        // Navigate to the action URL if provided, otherwise fallback intelligently
        if (notification.actionUrl) {
            navigate(notification.actionUrl);
        } else if (notification.title.toLowerCase().includes('referral')) {
            navigate("/referrals");
        }
        
        setIsOpen(false);
    };

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full relative transition-colors"
                >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 w-4 h-4 bg-orange-500 border-2 border-white rounded-full flex items-center justify-center text-[8px] font-bold text-white">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end" className="w-80 bg-white border-gray-100 shadow-lg rounded-xl p-0 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50/80 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">Notifications</span>
                        {unreadCount > 0 && (
                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
                                {unreadCount} new
                            </span>
                        )}
                    </div>
                    {notifications.length > 0 && (
                        <div className="flex gap-1">
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                                onClick={(e) => {
                                    e.preventDefault();
                                    markAllAsRead();
                                }}
                                title="Mark all as read"
                            >
                                <CheckCircle2 size={16} />
                            </Button>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 text-gray-400 hover:text-red-600 hover:bg-red-50"
                                onClick={(e) => {
                                    e.preventDefault();
                                    clearAll();
                                }}
                                title="Clear all"
                            >
                                <Trash2 size={16} />
                            </Button>
                        </div>
                    )}
                </div>

                <ScrollArea className="h-[350px]">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full py-10 text-gray-400">
                            <Bell size={32} className="mb-2 opacity-20" />
                            <p className="text-sm">No notifications yet</p>
                        </div>
                    ) : (
                        <div className="flex flex-col py-1">
                            {notifications.map((notification) => (
                                <DropdownMenuItem
                                    key={notification.id}
                                    className={`px-4 py-3 flex flex-col items-start gap-1 cursor-pointer focus:bg-gray-50 border-l-2 ${
                                        notification.isRead 
                                            ? "border-transparent opacity-70" 
                                            : "border-blue-500 bg-blue-50/30"
                                    }`}
                                    onClick={() => handleNotificationClick(notification)}
                                >
                                    <div className="flex justify-between w-full items-start gap-2">
                                        <span className={`text-sm ${notification.isRead ? "font-medium text-gray-700" : "font-semibold text-gray-900"}`}>
                                            {notification.title}
                                        </span>
                                        <span className="text-[10px] text-gray-400 whitespace-nowrap mt-0.5">
                                            {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 line-clamp-2 w-full leading-relaxed">
                                        {notification.message}
                                    </p>
                                </DropdownMenuItem>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
