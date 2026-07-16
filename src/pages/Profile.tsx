import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { getStaffById } from "@/api/userAPI";
import { useMsal } from "@azure/msal-react";
import { getGraphToken } from "@/api/graphAPI";
import { toast } from "sonner";

export default function Profile() {
    const { currentUser } = useAuthStore();
    const { instance, accounts } = useMsal();
    const [dbUser, setDbUser] = useState<any>(null);
    const [msPhotoUrl, setMsPhotoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        let createdUrl: string | null = null;

        const fetchProfileData = async () => {
            if (!currentUser) return;
            setIsLoading(true);
            try {
                // 1. Fetch live user details from Database
                const staffRes = await getStaffById(currentUser.userId);
                if (active && staffRes?.data?.staff) {
                    setDbUser(staffRes.data.staff);
                }
            } catch (err) {
                console.error("Failed to load user database details", err);
            } finally {
                if (active) setIsLoading(false);
            }

            // 2. Fetch MS Teams profile photo silently if MSAL account is active
            if (accounts.length > 0) {
                try {
                    const token = await getGraphToken(instance, accounts[0], false);
                    const photoRes = await fetch("https://graph.microsoft.com/v1.0/me/photo/$value", {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    });
                    if (active && photoRes.ok) {
                        const blob = await photoRes.blob();
                        createdUrl = URL.createObjectURL(blob);
                        setMsPhotoUrl(createdUrl);
                    }
                } catch (err) {
                    console.warn("Silent MS Graph photo fetch bypassed/failed (standard if photo is not set)", err);
                }
            }
        };

        fetchProfileData();

        return () => {
            active = false;
            if (createdUrl) {
                URL.revokeObjectURL(createdUrl);
            }
        };
    }, [currentUser, instance, accounts]);

    const handleCopy = (text: string, label: string) => {
        if (!text || text === "N/A") return;
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied to clipboard`);
    };

    if (!currentUser) return null;

    const phoneDisplay = isLoading ? "Loading..." : (dbUser?.phone || "N/A");
    const designationDisplay = isLoading ? "Loading..." : (dbUser?.designation || "N/A");
    const departmentDisplay = isLoading 
        ? "Loading..." 
        : (dbUser?.departments && dbUser.departments.length > 0 
            ? dbUser.departments.map((d: any) => d.departmentName).join(", ") 
            : "N/A");

    return (
        <div className="flex-1 p-10 bg-gray-50/30 h-full overflow-y-auto">
            <h1 className="text-xl lg:text-2xl font-bold text-[#1E293B] mb-8">My Profile</h1>

            <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100 max-w-4xl flex gap-20 items-start relative">

                {/* Left Side: Avatar (MS Teams photo or fallback to initials, completely bypassing S3/Spaces) */}
                <div className="flex flex-col items-center gap-4 order-2">
                    <Avatar className="h-48 w-48 border-4 border-white shadow-xl">
                        {msPhotoUrl && <AvatarImage src={msPhotoUrl} className="object-cover" />}
                        <AvatarFallback className="text-4xl font-bold bg-indigo-100 text-indigo-700">
                            {getInitials(currentUser.fullName)}
                        </AvatarFallback>
                    </Avatar>
                </div>

                {/* Right Side: Details (Purely Read-only) */}
                <div className="flex-1 space-y-8 order-1">
                    <div className="space-y-1">
                        <h2 className="text-3xl font-bold text-[#1E293B] uppercase tracking-wide">
                            {currentUser.fullName}
                        </h2>
                        <p className="text-gray-500 font-medium text-lg">{currentUser.email}</p>
                    </div>

                    <div className="h-px bg-gray-100 w-full" />

                    <div className="space-y-6 max-w-lg">
                        <div className="grid grid-cols-12 items-center gap-4">
                            <Label className="col-span-4 text-gray-500 font-semibold text-base">Phone Number</Label>
                            <div className="col-span-8">
                                <div
                                    className={`bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-gray-700 font-medium transition-colors ${phoneDisplay !== "N/A" ? "cursor-pointer hover:border-gray-300" : ""}`}
                                    onClick={() => handleCopy(phoneDisplay, "Phone number")}
                                >
                                    {phoneDisplay}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-12 items-center gap-4">
                            <Label className="col-span-4 text-gray-500 font-semibold text-base">Department</Label>
                            <div className="col-span-8">
                                <div className="bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-gray-700 font-medium">
                                    {departmentDisplay}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-12 items-center gap-4">
                            <Label className="col-span-4 text-gray-500 font-semibold text-base">Designation</Label>
                            <div className="col-span-8">
                                <div className="bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-gray-700 font-medium">
                                    {designationDisplay}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
