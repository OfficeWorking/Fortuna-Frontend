import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {  Paperclip, Send, X, File } from "lucide-react";

interface ChatInputProps {
    message: string;
    setMessage: (msg: string) => void;
    onSend: () => void;
    onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
    selectedFile: File | null;
    onClearFile: () => void;
    isSending: boolean;
    isUploading: boolean;
}

export function ChatInput({
    message,
    setMessage,
    onSend,
    onFileSelect,
    selectedFile,
    onClearFile,
    isSending,
    isUploading
}: ChatInputProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            // Allow sending if there is a message OR a file
            if (message.trim() || selectedFile) {
                onSend();
            }
        }
    };

    return (
        <div className="p-8 pb-10 border-t border-gray-100 shrink-0">
            {selectedFile && (
                <div className="mb-2 flex items-center gap-2 bg-gray-50 border border-gray-100 p-2 rounded-xl w-fit">
                    <div className="bg-white p-1 rounded-lg border border-gray-100">
                        <File size={16} className="text-blue-500" />
                    </div>
                    <span className="text-sm text-gray-600 max-w-[200px] truncate">{selectedFile.name}</span>
                    <button
                        onClick={onClearFile}
                        className="p-1 hover:bg-gray-200 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}
            <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-2xl p-2 pl-4 shadow-sm focus-within:ring-2 focus-within:ring-[#73C14F]/20 transition-all">
                <Input
                    placeholder="Enter message..."
                    className="flex-1 border-none bg-transparent h-10 px-0 text-sm focus-visible:ring-0 placeholder:text-gray-400"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isSending}
                />
                <div className="flex items-center gap-1">
                    <input
                        type="file"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={(e) => {
                            onFileSelect(e);
                            // Reset input value to allow same file selection again if needed
                            if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                    />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-gray-400 hover:text-gray-600 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading || isSending}
                    >
                        {isUploading ? <></> : <Paperclip size={18} />}
                    </Button>
                    <div className="w-[1px] h-6 bg-gray-100 mx-1" />
                    <Button
                        className="h-10 bg-[#2B87C2] hover:bg-[#236da1] text-white px-4 md:px-6 gap-2 font-bold rounded-xl shadow-xs transition-all disabled:opacity-50"
                        onClick={onSend}
                        disabled={(!message.trim() && !selectedFile) || isSending}
                    >
                        {isSending ? <></> : <Send size={16} />}
                        <span className="hidden md:inline">Send</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
