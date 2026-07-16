import { useSearchParams, useNavigate } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { openModal } from "@/stores/modalStore";
import { CreateChatModal } from "../components/features/Messages/CreateChatModal";
import { getPresignedUrl, uploadToSpace, getDownloadUrl } from "@/api/documentAPI";
import { toast } from "sonner";

// New Components
import { ChatSidebar } from "../components/features/Messages/ChatSidebar";
import { ChatHeader } from "../components/features/Messages/ChatHeader";
import { MessageList } from "../components/features/Messages/MessageList";
import { ChatInput } from "../components/features/Messages/ChatInput";

export default function Messages() {
    const { currentUser } = useAuthStore();

    const handleDownload = async (fileKey: string, fileName: string) => {
        if (!currentUser) return;
        try {
            const res = await getDownloadUrl(fileKey, currentUser.userId, fileName);
            if (res.data?.url) {
                window.location.href = res.data.url;
            } else {
                toast.error("Failed to get download URL");
            }
        } catch (error) {
            console.error("Download failed", error);
            toast.error("Download failed");
        }
    };

    const {
        chats,
        activeChatId,
        setActiveChatId,
        messages,
        sendMessage,
        deleteChat,
        isLoadingChats,
        activePartnerPresence
        // isAuthenticating // Not used
    } = useChat();

    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const paramChatId = searchParams.get('chatId');

    // Sync URL param with active chat
    useEffect(() => {
        if (paramChatId) {
            setActiveChatId(paramChatId);
        }
    }, [paramChatId, setActiveChatId]);

    const [isUploading, setIsUploading] = useState(false);

    // Filter chats based on search
    const [chatSearch, setChatSearch] = useState("");

    // Safety check for chats
    const safeChats = Array.isArray(chats) ? chats : [];

    const filteredChats = safeChats.filter(chat =>
        chat.partnerName?.toLowerCase().includes(chatSearch.toLowerCase())
    );

    const handleSendMessage = async () => {
        if (!newMessage.trim() && !selectedFile) return;
        setIsSending(true);
        try {
            let fileKey: string | undefined = undefined;
            let fileName: string | undefined = undefined;
            let fileType: 'text' | 'file' | undefined = undefined;

            if (selectedFile) {
                // Upload logic
                setIsUploading(true);
                const uploadPayload = {
                    userId: currentUser?.userId || '',
                    fileName: selectedFile.name,
                    fileType: selectedFile.type,
                    folderName: `chats/${activeChatId}`
                };

                const presignedRes = await getPresignedUrl(uploadPayload);

                if (!presignedRes?.data?.url) throw new Error("Failed to get upload URL");

                await uploadToSpace(presignedRes.data.url, selectedFile);

                fileKey = presignedRes.data.key;
                fileName = selectedFile.name;
                fileType = 'file';
                setIsUploading(false);
            }

            // Send message with or without file
            // When sending a file, we can include the text message as well
            await sendMessage(newMessage, fileKey, fileName, fileType);

            setNewMessage("");
            setSelectedFile(null);
        } catch (error) {
            console.error("Failed to send message", error);
            setIsUploading(false);
        } finally {
            setIsSending(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setSelectedFile(file);
    };

    const activeChat = safeChats.find(c => c.id === activeChatId);

    return (
        <div
            className="flex bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
            style={{ height: '800px' }}
        >
            <ChatSidebar
                chats={filteredChats}
                activeChatId={activeChatId}
                onSelectChat={setActiveChatId}
                searchQuery={chatSearch}
                setSearchQuery={setChatSearch}
                isLoading={isLoadingChats}
                onCreateChat={() => openModal(<CreateChatModal />, "New Chat", "Start a conversation", "400px")}
            />

            {/* Chat Content */}
            <div className="flex-1 flex flex-col bg-white relative">
                {!activeChatId ? (
                    <div className="flex-1 flex items-center justify-center flex-col gap-4 text-gray-300">
                        <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center">
                            <MoreHorizontal size={32} />
                        </div>
                        <p>Select a chat to start messaging</p>
                    </div>
                ) : (
                    <>
                        <ChatHeader
                            activeChat={activeChat}
                            onDeleteChat={deleteChat}
                            status={activePartnerPresence}
                            onCloseChat={() => {
                                navigate('/messages');
                                setActiveChatId(null);
                            }}
                        />

                        <MessageList
                            messages={messages}
                            currentUser={currentUser}
                            onDownload={handleDownload}
                        />

                        <ChatInput
                            message={newMessage}
                            setMessage={setNewMessage}
                            onSend={handleSendMessage}
                            onFileSelect={handleFileUpload}
                            selectedFile={selectedFile}
                            onClearFile={() => setSelectedFile(null)}
                            isSending={isSending}
                            isUploading={isUploading}
                        />
                    </>
                )}
            </div>
        </div>
    );
}
