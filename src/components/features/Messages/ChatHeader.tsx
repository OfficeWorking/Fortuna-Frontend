import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, X } from "lucide-react";
import { getInitials } from "@/lib/utils";
import { UserInfoDialog } from "./UserInfoDialog";
import { openModal } from "@/stores/modalStore";
import { ClearChatConfirmModal } from "./ClearChatConfirmModal";

interface ChatHeaderProps {
    children?: React.ReactNode;
    activeChat: any;
    onDeleteChat: () => void;
    onCloseChat: () => void;
    status?: 'online' | 'offline';
}

export function ChatHeader({ activeChat, onDeleteChat, onCloseChat, status = 'offline' }: ChatHeaderProps) {
    if (!activeChat) return null;

    return (
        <div className="px-8 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4">
                <UserInfoDialog partner={activeChat}>
                    <div className="relative cursor-pointer hover:opacity-80 transition-opacity">
                        <Avatar className="h-10 w-10 border border-gray-100">
                            <AvatarFallback className="bg-indigo-100 text-indigo-700 text-sm font-bold">
                                {getInitials(activeChat.partnerName)}
                            </AvatarFallback>
                        </Avatar>
                        <span className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${status === 'online' ? 'bg-green-500' : 'bg-gray-300'}`} />
                    </div>
                </UserInfoDialog>

                <div>
                    <h3 className="text-base font-bold text-[#1E293B]">
                        {activeChat.partnerName || "User"}
                    </h3>
                    <span className={`text-xs font-medium ${status === 'online' ? 'text-green-500' : 'text-gray-400'}`}>
                        {status === 'online' ? 'Online' : 'Offline'}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl bg-transparent text-gray-400">
                            <MoreVertical size={20} />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            className="text-red-500 focus:text-red-500 cursor-pointer"
                            onClick={() => openModal(
                                <ClearChatConfirmModal
                                    onConfirm={onDeleteChat}
                                    partnerName={activeChat?.partnerName || "User"}
                                />,
                                "Confirm Action",
                                "Please confirm if you want to proceed",
                                "450px"
                            )}
                        >
                            Clear Chat
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-xl bg-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                    onClick={onCloseChat}
                >
                    <X size={20} />
                </Button>
            </div>
        </div>
    );
}
