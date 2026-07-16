import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Mail, Briefcase, Sparkles } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface UserInfoDialogProps {
    partner: {
        partnerName?: string;
        partnerEmail?: string;
        partnerDepartment?: any;
        partnerServices?: any[];
    };
    children: React.ReactNode;
}

export function UserInfoDialog({ partner, children }: UserInfoDialogProps) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-center">User Profile</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col items-center space-y-4 py-4">
                    <Avatar className="h-24 w-24 border-4 border-gray-50">
                        <AvatarFallback className="bg-indigo-100 text-indigo-700 text-3xl font-bold">
                            {getInitials(partner.partnerName)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="text-center space-y-1">
                        <h3 className="text-xl font-bold text-[#1E293B]">
                            {partner.partnerName || "User"}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center justify-center gap-1.5">
                            <Mail size={14} />
                            {partner.partnerEmail}
                        </p>
                    </div>

                    <div className="w-full grid grid-cols-2 gap-4 pt-4">
                        <div className="bg-gray-50 p-4 rounded-2xl flex flex-col items-center text-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                <Briefcase size={16} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Department</p>
                                <p className="font-semibold text-gray-900 text-sm">
                                    {partner.partnerDepartment?.departmentName || "N/A"}
                                </p>
                            </div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-2xl flex flex-col items-center text-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                                <Sparkles size={16} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Services</p>
                                <p className="font-semibold text-gray-900 text-sm">
                                    {partner.partnerServices?.map(s => s.serviceName).join(", ") || "No services"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center w-full pt-2">
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
