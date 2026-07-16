import { useEffect, useRef } from "react";
import { format } from "date-fns";
import { Check, CheckCheck, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageListProps {
    messages: any[];
    currentUser: any;
    onDownload: (fileUrl: string, fileName: string) => void;
}

export function MessageList({ messages, currentUser, onDownload }: MessageListProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-slate-50/60">
            {messages.map((msg) => {
                const isMe = msg.senderId === currentUser?.userId;
                return (
                    <div key={msg.id} className={cn("flex flex-col group", isMe ? "items-end" : "items-start")}>
                        <div className={cn("flex items-start gap-2 mb-1", isMe && "flex-row-reverse")}>
                            <div className={cn(
                                "p-3 rounded-2xl max-w-[400px] text-sm break-words shadow-xs border",
                                isMe
                                    ? "bg-[#2B87C2] text-white border-[#2B87C2] rounded-tr-none"
                                    : "bg-white text-gray-700 border-gray-100 rounded-tl-none"
                            )}>
                                {msg.type === 'file' ? (
                                    <div className="flex items-center gap-3">
                                        <div className={cn("p-2 rounded-lg", isMe ? "bg-white/20" : "bg-gray-100")}>
                                            <FileText size={20} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-bold">{msg.fileName}</span>
                                            <span
                                                className="text-xs opacity-80 cursor-pointer hover:underline"
                                                onClick={() => onDownload(msg.fileUrl!, msg.fileName || 'file')}
                                            >
                                                Download
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="leading-relaxed">{msg.text}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 px-1">
                            <span className="text-[10px] text-gray-400">
                                {msg.timestamp ? format(new Date(msg.timestamp), 'p') : '...'}
                            </span>
                            {isMe && msg.status && (
                                msg.status === 'read' ? (
                                    <CheckCheck size={14} className="text-[#2B87C2] font-bold" />
                                ) : msg.status === 'delivered' ? (
                                    <CheckCheck size={14} className="text-gray-400" />
                                ) : (
                                    <Check size={14} className="text-gray-400" />
                                )
                            )}
                        </div>
                    </div>
                );
            })}
            <div ref={messagesEndRef} />
        </div>
    );
}
