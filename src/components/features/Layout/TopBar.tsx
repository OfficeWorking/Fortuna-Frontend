// import { Bell } from "lucide-react";
import logo from "@/assets/FortunaLogo-dark.png";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Button } from "@/components/ui/button";
import { ChatNotificationDropdown } from "../Messages/ChatNotificationDropdown";
import { NotificationDropdown } from "./NotificationDropdown";
import { useAuthStore, setCurrentUser, setRole, setViewMode } from "@/stores/auth";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import * as documentAPI from "@/api/documentAPI";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogoutMutation } from "@/hooks/mutations/userMutations";
// import { useMsal } from "@azure/msal-react";

export default function TopBar() {
    const { currentUser } = useAuthStore();
    const navigate = useNavigate();

    // const { instance } = useMsal();
    const { logoutMutation } = useLogoutMutation({
        onSuccess: () => {
            // Nullify Zustand in-memory state explicitly to break persistence
            setCurrentUser(null);
            setRole(null);
            setViewMode(null);
            localStorage.removeItem("AccessToken");
            // Redirect to home (Local Logout only) storage
            localStorage.clear();
            sessionStorage.clear();

            // Clear cookies
            document.cookie.split(";").forEach((c) => {
                document.cookie = c
                    .replace(/^ +/, "")
                    .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
            });

            // Redirect to home (Local Logout only)
            // instance.logoutRedirect(); // Removed to prevent signing out of Microsoft account globally
            window.location.href = "/";
        }
    })

    const handleLogout = () => {
        logoutMutation.mutate();
    };

    return (
        <div className="w-full py-2 bg-white border-b border-gray-100 px-10 flex items-center justify-between sticky top-0 z-50">
            <div className="flex items-center">
                <img src={logo} alt="Fortuna Logo" className="h-10 w-auto" />
            </div>

            <div className="flex items-center gap-4">
                <ChatNotificationDropdown />
                <NotificationDropdown />

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-3 ml-2 cursor-pointer group outline-hidden">
                            <Avatar className="h-8 w-8 border-2 border-transparent bg-linear-to-tr from-[#2B87C2] to-[#73C14F] p-0.5 shadow-sm transition-transform group-hover:scale-105">
                                <TopBarAvatarImage src={currentUser?.profilePicUrl} />
                                <AvatarFallback className="bg-white text-sm font-bold text-gray-700">
                                    {currentUser?.fullName ? currentUser.fullName.charAt(0).toUpperCase() : "U"}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 bg-white border-gray-100 shadow-md rounded-xl p-1">
                        <div className="flex flex-col space-y-1 p-2">
                            <p className="text-sm font-medium leading-none text-gray-900">{currentUser?.fullName}</p>
                            <p className="text-xs leading-none text-gray-500 truncate">{currentUser?.email}</p>
                        </div>
                        <DropdownMenuSeparator className="bg-gray-100 m-1" />
                        <DropdownMenuItem
                            className="rounded-lg cursor-pointer focus:bg-gray-50 text-gray-700 font-medium px-3 py-2"
                            onClick={() => navigate("/profile")}
                        >
                            Profile
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-gray-100 m-1" />
                        <DropdownMenuItem
                            className="rounded-lg cursor-pointer focus:bg-red-50 text-red-600 font-medium px-3 py-2"
                            onClick={handleLogout}
                        >
                            Log out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}

function TopBarAvatarImage({ src }: { src?: string }) {
    const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(undefined);
    const { currentUser } = useAuthStore();

    useEffect(() => {
        const fetchUrl = async () => {
            if (!src || !currentUser) {
                setResolvedSrc(undefined);
                return;
            }
            if (src.startsWith("http")) {
                setResolvedSrc(src);
                return;
            }
            try {
                const res = await documentAPI.getDownloadUrl(src, currentUser.userId);
                if (res.data?.url) {
                    setResolvedSrc(res.data.url);
                }
            } catch (err) {
                console.error("Failed to load profile pic", err);
            }
        };
        fetchUrl();
    }, [src, currentUser]);

    if (!resolvedSrc) return null;
    return <AvatarImage src={resolvedSrc} className="object-cover" />;
}
