import { Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { cn, getInitials } from "@/lib/utils";
import { CustomSpinner } from "@/components/shared/CustomSpinner";

// ChatListItem Component
function ChatListItem({ chat, isActive, onClick }: { chat: any, isActive: boolean, onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "flex items-center gap-3 px-6 py-4 cursor-pointer transition-colors border-b border-transparent",
                isActive ? "bg-gray-50/80 border-gray-100" : "hover:bg-gray-50/50"
            )}
        >
            <div className="relative">
                <Avatar className="h-10 w-10 border border-gray-100">
                    <AvatarFallback className="bg-orange-100 text-orange-700 text-xs font-bold">
                        {getInitials(chat.partnerName || "User")}
                    </AvatarFallback>
                </Avatar>
                {/* Online status indicator placeholder */}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-sm font-bold text-[#1E293B] truncate">{chat.partnerName || "User"}</span>
                    <span className="text-[10px] text-gray-400 whitespace-nowrap">
                        {chat.lastMessageTimestamp ? format(new Date(chat.lastMessageTimestamp), 'p') : ''}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-gray-400 truncate leading-relaxed">
                        {chat.lastMessage || <i>No messages</i>}
                    </p>
                    {chat.unreadCount > 0 && (
                        <span className="flex items-center justify-center min-w-[18px] h-[18px] bg-green-500 text-white text-[10px] font-bold rounded-full px-1">
                            {chat.unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

interface ChatSidebarProps {
    chats: any[];
    activeChatId: string | null;
    onSelectChat: (id: string) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    isLoading: boolean;
    onCreateChat: () => void;
}

export function ChatSidebar({
    chats,
    activeChatId,
    onSelectChat,
    searchQuery,
    setSearchQuery,
    isLoading,
    onCreateChat
}: ChatSidebarProps) {
    return (
        <div className="w-[320px] border-r border-gray-100 flex flex-col">
            <div className="p-6 pb-2 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[#1E293B]">Chats</h2>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-full bg-gray-50 text-gray-400 hover:bg-[#73C14F] hover:text-white transition-all"
                    onClick={onCreateChat}
                >
                    <Plus size={18} />
                </Button>
            </div>

            <div className="px-6 py-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <Input
                        placeholder="Chats search..."
                        className="pl-10 h-11 bg-gray-50/50 border-gray-200 rounded-xl placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                {isLoading && (
                    <CustomSpinner variant="modal" size={96} fixed={true} />
                )}
                {chats.length === 0 && !isLoading ? (
                    <div className="p-8 text-center text-gray-400 text-sm">No chats yet</div>
                ) : (
                    chats.map((chat) => (
                        <ChatListItem
                            key={chat.id}
                            chat={chat}
                            isActive={chat.id === activeChatId}
                            onClick={() => onSelectChat(chat.id)}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
