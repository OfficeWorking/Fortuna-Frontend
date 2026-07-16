import { MessageCircle } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useChat } from "@/hooks/useChat";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { cn, getInitials } from "@/lib/utils";

export function ChatNotificationDropdown() {
    const { chats, isLoadingChats } = useChat();
    const navigate = useNavigate();

    const recentChats = chats.slice(0, 5);
    const unreadTotal = chats.reduce((acc, chat) => acc + (chat.unreadCount || 0), 0);

    const handleChatClick = (chatId: string) => {
        // setActiveChatId(chatId); // No longer needed as state is local, using URL param instead
        navigate(`/messages?chatId=${chatId}`);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full text-gray-400 hover:text-[#2B87C2] hover:bg-blue-50 transition-all">
                    <MessageCircle size={20} />
                    {unreadTotal > 0 && (
                        <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0 rounded-2xl border-gray-100 shadow-xl bg-white overflow-hidden">
                <DropdownMenuLabel className="p-4 flex items-center justify-between bg-gray-50/50">
                    <span className="font-bold text-[#1E293B]">Messages</span>
                    {unreadTotal > 0 && (
                        <span className="bg-[#2B87C2] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {unreadTotal} new
                        </span>
                    )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="m-0 bg-gray-100" />

                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                    {isLoadingChats ? (
                        <div className="p-8 text-center text-gray-400 text-xs">Loading chats...</div>
                    ) : recentChats.length === 0 ? (
                        <div className="p-8 text-center text-gray-400 text-xs">No recent messages</div>
                    ) : (
                        recentChats.map((chat) => (
                            <DropdownMenuItem
                                key={chat.id}
                                onClick={() => handleChatClick(chat.id)}
                                className="flex items-center gap-3 p-3 cursor-pointer focus:bg-gray-50 border-b border-gray-50 last:border-0"
                            >
                                <div className="relative">


                                    <Avatar className="h-10 w-10 border border-gray-100">
                                        <AvatarFallback className={cn(
                                            "text-xs font-bold",
                                            chat.unreadCount ? "bg-blue-50 text-blue-600" : "bg-gray-50 text-gray-500"
                                        )}>
                                            {getInitials(chat.partnerName)}
                                        </AvatarFallback>
                                    </Avatar>
                                    {chat.unreadCount ? (
                                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#2B87C2] border-2 border-white rounded-full" />
                                    ) : null}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-0.5">
                                        <span className={cn(
                                            "text-sm truncate",
                                            chat.unreadCount ? "font-bold text-[#1E293B]" : "font-medium text-gray-700"
                                        )}>
                                            {chat.partnerName || "User"}
                                        </span>
                                        <span className="text-[10px] text-gray-400 whitespace-nowrap">
                                            {chat.lastMessageTimestamp ? format(new Date(chat.lastMessageTimestamp), 'p') : ''}
                                        </span>
                                    </div>
                                    <p className={cn(
                                        "text-xs truncate",
                                        chat.unreadCount ? "text-gray-900 font-medium" : "text-gray-400"
                                    )}>
                                        {chat.lastMessage || "No messages"}
                                    </p>
                                </div>
                            </DropdownMenuItem>
                        ))
                    )}
                </div>

                <DropdownMenuSeparator className="m-0 bg-gray-100" />
                <div className="p-2 bg-gray-50/50">
                    <Button
                        variant="ghost"
                        className="w-full h-8 text-xs font-medium text-[#2B87C2] hover:text-[#236da1] hover:bg-transparent"
                        onClick={() => navigate("/messages")}
                    >
                        View all messages
                    </Button>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
