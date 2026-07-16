import { useEffect, useState } from "react";
import {
    ref,
    onValue,
    push,
    serverTimestamp,
    set,
    update,
    query,
    orderByChild,
    get,
    onDisconnect
} from "firebase/database";
import { signInWithCustomToken, type User as FirebaseUser } from "firebase/auth";
import { auth, rtdb } from "@/config/firebaseConfig";
import { getAuthToken } from "@/api/chatAPI";
import { useAuthStore } from "@/stores/auth";
import { getStaffById } from "@/api/userAPI";
import { toast } from "sonner";

export interface Message {
    id?: string;
    text: string;
    senderId: string;
    senderName?: string;
    timestamp: any;
    type?: "text" | "file";
    fileUrl?: string;
    fileName?: string;
    status?: "sent" | "delivered" | "read";
}

export interface ChatMetadata {
    id: string;
    participants: Record<string, boolean>;
    type: "direct";
    lastMessage?: string;
    lastMessageTimestamp?: number;
    unreadCount?: number;
    partnerId?: string; // Derived for UI
    partnerName?: string; // Resolved name
    partnerEmail?: string;
    partnerDepartment?: any;
    partnerServices?: any[];
}

export const useChat = () => {
    const { currentUser } = useAuthStore();
    // const { data: staffData } = useGetAllStaffQuery(); // Removed for batched fetching optimization

    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
    const [chats, setChats] = useState<ChatMetadata[]>([]);
    const [activeChatId, setActiveChatId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoadingChats, setIsLoadingChats] = useState(true);
    const [isAuthenticating, setIsAuthenticating] = useState(true);
    const [activePartnerPresence, setActivePartnerPresence] = useState<'online' | 'offline'>('offline');

    // 1. Authenticate & Manage Presence
    useEffect(() => {
        let isMounted = true;

        const authenticate = async () => {
            if (!currentUser) {
                setIsAuthenticating(false);
                return;
            }

            try {
                // Check if already signed in
                if (auth.currentUser) {
                    if (isMounted) {
                        setFirebaseUser(auth.currentUser);
                        setIsAuthenticating(false);
                    }
                    return;
                }

                const token = await getAuthToken();
                const userCredential = await signInWithCustomToken(auth, token);

                if (isMounted) {
                    setFirebaseUser(userCredential.user);
                    setIsAuthenticating(false);
                }

            } catch (error) {
                console.error("Firebase Auth Error:", error);
                if (isMounted) setIsAuthenticating(false);
                toast.error("Failed to connect to chat server");
            }
        };

        if (currentUser) {
            authenticate();
        }

        return () => {
            isMounted = false;
        };
    }, [currentUser]);

    // Handle Presence (Separated for clarity, depends on firebaseUser)
    useEffect(() => {
        if (!firebaseUser || !currentUser) return;

        const presenceRef = ref(rtdb, `status/${currentUser.userId}`);
        const connectedRef = ref(rtdb, '.info/connected');

        const unsubscribe = onValue(connectedRef, (snap) => {
            if (snap.val() === true) {
                // We're connected (or reconnected)!
                // Set flag to offline when we disconnect
                onDisconnect(presenceRef).set({ state: 'offline', last_changed: serverTimestamp() }).then(() => {
                    // We're online
                    set(presenceRef, { state: 'online', last_changed: serverTimestamp() });
                });
            }
        });

        return () => {
            unsubscribe();
            // Optional: Set offline explicitly on unmount if desired, but onDisconnect handles unexpected drops
            // set(presenceRef, { state: 'offline', last_changed: serverTimestamp() });
        };
    }, [firebaseUser, currentUser]);


    // Monitor Active Partner Presence
    useEffect(() => {
        if (!activeChatId || !chats.length) {
            setActivePartnerPresence('offline');
            return;
        }

        const activeChat = chats.find(c => c.id === activeChatId);
        const partnerId = activeChat?.partnerId;

        if (!partnerId) return;

        const statusRef = ref(rtdb, `status/${partnerId}`);
        const unsubscribe = onValue(statusRef, (snapshot) => {
            const data = snapshot.val();
            if (data && data.state === 'online') {
                setActivePartnerPresence('online');
            } else {
                setActivePartnerPresence('offline');
            }
        });

        return () => unsubscribe();
    }, [activeChatId, chats]);

    // 2. Fetch User Chats
    useEffect(() => {
        if (!firebaseUser || !currentUser) return;

        const userChatsRef = ref(rtdb, `user_chats/${currentUser.userId}`);
        const unsubscribe = onValue(userChatsRef, async (snapshot) => {
            const data = snapshot.val();
            if (data) {
                // Initial load of chats
                const rawChats = Object.entries(data).map(([key, val]: [string, any]) => ({
                    id: key,
                    ...val
                }));

                // Collect Partner IDs
                const partnerIds = rawChats.map(c => c.partnerId).filter(id => id);
                const uniqueIds = Array.from(new Set(partnerIds));

                let profilesMap: Record<string, any> = {};

                // Fetch details for these IDs (Optimized Batch Fetch)
                if (uniqueIds.length > 0) {
                    try {
                        // We can implement a caching layer here if needed, but for now fetch fresh
                        const res = await getStaffById(uniqueIds);
                        if (res.data?.staff) {
                            res.data.staff.forEach((u: any) => {
                                profilesMap[u.id] = u;
                            });
                        }
                    } catch (err) {
                        console.error("Failed to fetch chat profiles", err);
                    }
                }

                const loadedChats = rawChats.map((chat) => {
                    const partner = profilesMap[chat.partnerId];
                    const clearedAt = chat.clearedAt || 0;
                    const hasCleared = clearedAt > 0 && chat.lastMessageTimestamp <= clearedAt;
                    return {
                        ...chat,
                        lastMessage: hasCleared ? "" : chat.lastMessage,
                        lastMessageTimestamp: hasCleared ? 0 : chat.lastMessageTimestamp,
                        partnerName: partner?.fullName || "User",
                        partnerEmail: partner?.email,
                        partnerDepartment: partner?.departments?.[0],
                        partnerServices: partner?.services
                    };
                }).sort((a: any, b: any) => b.lastMessageTimestamp - a.lastMessageTimestamp);

                setChats(loadedChats);

                // Check if active chat has unread messages (received while active)
                if (activeChatId) {
                    const currentActiveChat = loadedChats.find(c => c.id === activeChatId);
                    if (currentActiveChat && currentActiveChat.unreadCount > 0) {
                        // Reset immediately
                        const userChatRef = ref(rtdb, `user_chats/${currentUser.userId}/${activeChatId}`);
                        update(userChatRef, { unreadCount: 0 });
                    }
                }

            } else {
                setChats([]);
            }
            setIsLoadingChats(false);
        });

        return () => {
            unsubscribe();
            setIsLoadingChats(false);
        };
    }, [firebaseUser, currentUser, activeChatId]);

    // 3. Listen to Messages for Active Chat
    useEffect(() => {
        if (!activeChatId || !currentUser) {
            setMessages([]);
            return;
        }

        const clearedAtRef = ref(rtdb, `user_chats/${currentUser.userId}/${activeChatId}/clearedAt`);
        let unsubscribeMessages = () => {};

        const unsubscribeClearedAt = onValue(clearedAtRef, (clearedSnap) => {
            const clearedAt = clearedSnap.val() || 0;

            unsubscribeMessages();

            const messagesRef = ref(rtdb, `chats/${activeChatId}/messages`);
            const messagesQuery = query(messagesRef, orderByChild('timestamp'));

            unsubscribeMessages = onValue(messagesQuery, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    const loadedMessages = Object.entries(data).map(([key, val]: [string, any]) => ({
                        id: key,
                        ...val,
                    }));
                    // Ensure timestamp order
                    loadedMessages.sort((a, b) => a.timestamp - b.timestamp);

                    // Filter out messages <= clearedAt
                    const filteredMessages = loadedMessages.filter(m => !clearedAt || (m.timestamp && m.timestamp > clearedAt));

                    setMessages(filteredMessages);

                    // Mark messages as read logic would go here
                    markMessagesAsRead(activeChatId, filteredMessages);
                } else {
                    setMessages([]);
                }
            });
        });

        // Reset unread count for this chat
        const userChatRef = ref(rtdb, `user_chats/${currentUser.userId}/${activeChatId}`);
        update(userChatRef, { unreadCount: 0 });

        return () => {
            unsubscribeClearedAt();
            unsubscribeMessages();
        };
    }, [activeChatId, currentUser]);

    const markMessagesAsRead = (chatId: string, msgs: Message[]) => {
        if (!currentUser) return;

        msgs.forEach(msg => {
            if (msg.senderId !== currentUser.userId && msg.status !== 'read') {
                const msgRef = ref(rtdb, `chats/${chatId}/messages/${msg.id}`);
                update(msgRef, { status: 'read' });
            }
        });
    };

    // 4. Send Message
    const sendMessage = async (text: string, fileUrl?: string, fileName?: string, type: 'text' | 'file' = 'text') => {
        if (!activeChatId || !currentUser) return;

        const messagesRef = ref(rtdb, `chats/${activeChatId}/messages`);
        const newMessageRef = push(messagesRef);
        const timestamp = serverTimestamp();

        const messageData: any = {
            text,
            senderId: currentUser.userId,
            timestamp,
            status: 'sent',
            type
        };

        if (fileUrl) {
            messageData.fileUrl = fileUrl;
            messageData.fileName = fileName;
        }

        await set(newMessageRef, messageData);

        // Update last message for both participants
        // We need to know who the participants are. 
        // For optimization, we can fetch metadata one time or pass it in.
        // Assuming we have the chat metadata or can fetch it.
        const chatMetadataRef = ref(rtdb, `chats/${activeChatId}/metadata`);
        get(chatMetadataRef).then((snapshot) => {
            const metadata = snapshot.val();
            if (metadata && metadata.participants) {
                Object.keys(metadata.participants).forEach(userId => {
                    const userChatRef = ref(rtdb, `user_chats/${userId}/${activeChatId}`);
                    const updateData: any = {
                        lastMessage: type === 'file' ? `Sent a file: ${fileName}` : text,
                        lastMessageTimestamp: timestamp,
                        partnerId: Object.keys(metadata.participants).find(id => id !== userId) // Very basic peer finding
                    };

                    // Increment unread for recipient
                    if (userId !== currentUser.userId) {
                        // We need a transaction or just fetch current count to robustly increment, 
                        // but for simplicity here we might just set it if we don't have atomic increment easily accessible without transaction.
                        // Using transaction is better for unread count.
                        // Skipping complex transaction for now, assuming simple update. 
                        // TO DO: Implement robust unread increment. 
                        // For now, let's just update last message.
                        get(userChatRef).then(snap => {
                            const currentCount = snap.val()?.unreadCount || 0;
                            update(userChatRef, { ...updateData, unreadCount: currentCount + 1 });
                        });
                    } else {
                        update(userChatRef, updateData);
                    }
                });
            }
        });
    };

    // 5. Create New Chat (or get existing)
    const createChat = async (partnerId: string) => {
        if (!currentUser) return null;

        // Check if chat already exists (client-side check from loaded chats for optimization)
        // Ideally we check DB `user_chats/{userId}` looking for partnerId equal to target.
        const existingChat = chats.find(c => c.partnerId === partnerId);
        if (existingChat) {
            setActiveChatId(existingChat.id);
            return existingChat.id;
        }

        // Create new chat
        const newChatRef = push(ref(rtdb, 'chats'));
        const chatId = newChatRef.key;

        if (!chatId) return null;

        const metadata = {
            type: 'direct',
            participants: {
                [currentUser.userId]: true,
                [partnerId]: true
            },
            createdAt: serverTimestamp()
        };

        // Set metadata
        await set(ref(rtdb, `chats/${chatId}/metadata`), metadata);

        // Initialize user_chats for both
        const userChatData = {
            lastMessage: "",
            lastMessageTimestamp: serverTimestamp(),
            unreadCount: 0,
            partnerId: partnerId
        };
        await update(ref(rtdb, `user_chats/${currentUser.userId}/${chatId}`), userChatData);

        const partnerChatData = {
            lastMessage: "",
            lastMessageTimestamp: serverTimestamp(),
            unreadCount: 0,
            partnerId: currentUser.userId
        };
        await update(ref(rtdb, `user_chats/${partnerId}/${chatId}`), partnerChatData);

        setActiveChatId(chatId);
        return chatId;
    };


    const deleteChat = async () => {
        if (!activeChatId || !currentUser) return;

        try {
            const updates: any = {};
            updates[`user_chats/${currentUser.userId}/${activeChatId}/clearedAt`] = serverTimestamp();
            updates[`user_chats/${currentUser.userId}/${activeChatId}/lastMessage`] = "";
            updates[`user_chats/${currentUser.userId}/${activeChatId}/lastMessageTimestamp`] = 0;
            updates[`user_chats/${currentUser.userId}/${activeChatId}/unreadCount`] = 0;

            await update(ref(rtdb), updates);

            setMessages([]);
            toast.success("Chat cleared successfully");
        } catch (error) {
            console.error("Clear chat failed", error);
            toast.error("Failed to clear chat");
        }
    };

    return {
        firebaseUser,
        chats,
        activeChatId,
        setActiveChatId,
        messages,
        sendMessage,
        createChat,
        deleteChat,
        isLoadingChats,
        isAuthenticating,
        activePartnerPresence
    };
};
