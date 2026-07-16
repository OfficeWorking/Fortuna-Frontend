import { useEffect, useState } from "react";
import { ref, onValue, update, remove } from "firebase/database";
import { rtdb } from "@/config/firebaseConfig";
import { useAuthStore } from "@/stores/auth";
import { auth } from "@/config/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";

import type { AppNotification } from "@/types";

export const useNotifications = () => {
    const { currentUser } = useAuthStore();
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!currentUser?.userId) {
            setNotifications([]);
            setUnreadCount(0);
            setIsLoading(false);
            return;
        }

        let unsubscribeFromDB: () => void;

        // Wait for Firebase to authenticate before attaching the DB listener
        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (user) {
                // Now authenticated, safe to listen
                const notificationsRef = ref(rtdb, `notifications/${currentUser.userId}`);
                unsubscribeFromDB = onValue(notificationsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const loadedNotifications = Object.entries(data).map(([key, val]: [string, any]) => ({
                    id: key,
                    ...val,
                }));
                // Sort by newest first
                loadedNotifications.sort((a, b) => b.createdAt - a.createdAt);
                
                setNotifications(loadedNotifications);
                setUnreadCount(loadedNotifications.filter((n) => !n.isRead).length);
            } else {
                setNotifications([]);
                setUnreadCount(0);
            }
            setIsLoading(false);
            }, (error) => {
                console.error("Firebase notifications error:", error);
                setIsLoading(false);
            });
        } else {
             // Not authenticated
             setIsLoading(false);
        }
    });

        return () => {
            unsubscribeAuth();
            if (unsubscribeFromDB) unsubscribeFromDB();
        };
    }, [currentUser]);

    const markAsRead = async (notificationId: string) => {
        if (!currentUser?.userId) return;
        const notificationRef = ref(rtdb, `notifications/${currentUser.userId}/${notificationId}`);
        await update(notificationRef, { isRead: true });
    };

    const markAllAsRead = async () => {
        if (!currentUser?.userId) return;
        
        const updates: Record<string, any> = {};
        notifications.forEach((n) => {
            if (!n.isRead) {
                updates[`notifications/${currentUser.userId}/${n.id}/isRead`] = true;
            }
        });

        if (Object.keys(updates).length > 0) {
            await update(ref(rtdb), updates);
        }
    };

    const clearAll = async () => {
        if (!currentUser?.userId) return;
        const notificationsRef = ref(rtdb, `notifications/${currentUser.userId}`);
        await remove(notificationsRef);
    };

    return {
        notifications,
        unreadCount,
        isLoading,
        markAsRead,
        markAllAsRead,
        clearAll
    };
};
