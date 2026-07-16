import { Paperclip, Headset, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { closeModal } from "@/stores/modalStore";
import { useAuthStore } from "@/stores/auth";
import { useState, useMemo } from "react";
import { roles } from "@/constants/authConstants";
import { serviceTypes } from "@/constants/ticketConstants";
import { getPresignedUrl, uploadToSpace } from "@/api/documentAPI";
import { useCreateTicketMutation } from "@/hooks/api/useTicketQueries";
import { toast } from "sonner";

export default function RaiseTicketModal() {
    const { currentUser, userRole } = useAuthStore();


    const [isOnBehalfOf, setIsOnBehalfOf] = useState(false);
    const [formData, setFormData] = useState({
        fullName: currentUser?.fullName || "",
        email: currentUser?.email || "",
        serviceType: "" as string,
        subject: "",
        message: ""
    });

    const [files, setFiles] = useState<File[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const createTicketMutation = useCreateTicketMutation();

    const availableServiceTypes = useMemo(() => {

        const types = [];
        if (userRole === roles.STAFF) {
            console.log('   ---staff',);
            types.push(serviceTypes.ADMIN, serviceTypes.SUPER_ADMIN, serviceTypes.IT);
        } else if (userRole === roles.ADMIN) {
            types.push(serviceTypes.SUPER_ADMIN, serviceTypes.IT);
        } else if (userRole === roles.SUPER_ADMIN) {
            types.push(serviceTypes.IT);
        }
        return types;
    }, [currentUser?.userRole]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
        }
    };

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.serviceType || !formData.subject || !formData.message) {
            toast.error("Please fill in all required fields");
            return;
        }

        setIsUploading(true);
        try {
            const documentUrls: string[] = [];

            // Upload files one by one
            for (const file of files) {
                const uploadPayload = {
                    userId: currentUser?.userId || "",
                    fileName: file.name,
                    fileType: file.type,
                    uploadAction: "TICKETS"
                };

                const presignedRes = await getPresignedUrl(uploadPayload);
                const { url, key } = presignedRes.data;

                await uploadToSpace(url, file);
                documentUrls.push(key);
            }

            // Create Ticket
            await createTicketMutation.mutateAsync({
                ticketCategory: formData.serviceType,
                subject: formData.subject,
                ticketContent: formData.message,
                onBehalfOfName: isOnBehalfOf ? formData.fullName : null,
                onBehalfOfEmail: isOnBehalfOf ? formData.email : null,
                ticketDocumentUrls: documentUrls,
            });

            closeModal();
        } catch (err) {
            console.error("Failed to raise ticket:", err);
            toast.error("An error occurred while raising the ticket");
        } finally {
            setIsUploading(false);
        }
    };

    const isSubmitting = isUploading || createTicketMutation.isPending;


    return (
        <div className="bg-white rounded-[32px] p-10 max-w-[640px] w-full relative overflow-hidden shadow-2xl">
            {/* Background Accent */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-50/30 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center gap-5 mb-10 relative">
                <div className="h-14 w-14 rounded-[20px] bg-linear-to-br from-blue-50 to-blue-100 flex items-center justify-center shrink-0 border border-blue-100/50 shadow-sm">
                    <Headset className="h-7 w-7 text-[#2B87C2]" />
                </div>
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Raise a ticket</h2>
                    <p className="text-gray-500 text-sm font-medium mt-1">Our support team is here to help you with anything.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 relative">
                <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-3">
                        <Label htmlFor="fullName" className="text-sm font-bold text-gray-700 ml-1">Full Name</Label>
                        <Input
                            id="fullName"
                            value={formData.fullName}
                            onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                            disabled={!isOnBehalfOf}
                            placeholder="John Doe"
                            className="h-14 border-gray-100 rounded-2xl bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all duration-300 border-none px-5 font-medium placeholder:text-gray-400 disabled:opacity-70 disabled:cursor-not-allowed"
                        />
                    </div>
                    <div className="space-y-3">
                        <Label htmlFor="email" className="text-sm font-bold text-gray-700 ml-1">Email Address</Label>
                        <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                            disabled={!isOnBehalfOf}
                            placeholder="john@example.com"
                            className="h-14 border-gray-100 rounded-2xl bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all duration-300 border-none px-5 font-medium placeholder:text-gray-400 disabled:opacity-70 disabled:cursor-not-allowed"
                        />
                    </div>
                </div>

                <div className="flex items-center space-x-2 -mt-4">
                    <Checkbox
                        id="behalf"
                        checked={isOnBehalfOf}
                        onCheckedChange={(checked) => {
                            setIsOnBehalfOf(!!checked);
                            if (!checked) {
                                setFormData(prev => ({
                                    ...prev,
                                    fullName: currentUser?.fullName || "",
                                    email: currentUser?.email || ""
                                }));
                            }
                        }}
                    />
                    <label
                        htmlFor="behalf"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-600"
                    >
                        raise on someone's behalf
                    </label>
                </div>

                <div className="space-y-3">
                    <Label className="text-sm font-bold text-gray-700 ml-1">Select Service Type</Label>
                    <Select
                        value={formData.serviceType}
                        onValueChange={(val) => setFormData(prev => ({ ...prev, serviceType: val }))}
                    >
                        <SelectTrigger className="h-14 border-none rounded-2xl bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all duration-300 px-5 font-bold text-gray-700 shadow-none cursor-pointer">
                            <SelectValue placeholder="Select a service type" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-gray-100 shadow-2xl p-1 z-[100]">
                            {availableServiceTypes.length > 0 ? (
                                availableServiceTypes.map((type) => (
                                    <SelectItem key={type} value={type} className="rounded-xl font-medium py-3 cursor-pointer">
                                        {type}
                                    </SelectItem>
                                ))
                            ) : (
                                <SelectItem value="none" disabled className="rounded-xl font-medium py-3">
                                    No services available
                                </SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-3">
                    <Label htmlFor="subject" className="text-sm font-bold text-gray-700 ml-1">Subject</Label>
                    <div className="relative group">
                        <Input
                            id="subject"
                            value={formData.subject}
                            onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                            placeholder="What can we help you with?"
                            className="h-14 border-none rounded-2xl bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all duration-300 px-5 pr-32 font-medium placeholder:text-gray-400"
                        />
                        <div className="absolute right-2 top-2 bottom-2">
                            <Label
                                htmlFor="file-upload"
                                className="h-full px-5 bg-white border border-blue-100/50 text-[#2B87C2] text-xs font-bold rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all duration-300 flex items-center gap-2 shadow-sm active:scale-95 cursor-pointer"
                            >
                                <Paperclip className="h-4 w-4" />
                                + Add File
                            </Label>
                            <input
                                id="file-upload"
                                type="file"
                                multiple
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </div>
                    </div>
                    {files.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                            {files.map((file, idx) => (
                                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-[#2B87C2] text-xs font-bold rounded-lg border border-blue-100">
                                    <span className="max-w-[150px] truncate">{file.name}</span>
                                    <button type="button" onClick={() => removeFile(idx)} className="hover:text-red-500">
                                        <X className="h-3 w-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="space-y-3">
                    <Label htmlFor="message" className="text-sm font-bold text-gray-700 ml-1">Message Description</Label>
                    <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                        placeholder="Please provide as much detail as possible..."
                        className="min-h-[140px] border-none rounded-2xl bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all duration-300 px-5 py-4 font-medium resize-none placeholder:text-gray-400"
                    />
                </div>

                <div className="flex gap-5 pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={closeModal}
                        disabled={isSubmitting}
                        className="flex-1 h-14 rounded-2xl border-gray-100 text-gray-500 font-bold hover:bg-gray-50 hover:text-gray-900 border-2 transition-all duration-300"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 h-14 rounded-2xl bg-[#2B87C2] hover:bg-[#2376AC] text-white font-extrabold shadow-xl shadow-blue-100 hover:shadow-blue-200 transition-all duration-300 active:scale-[0.98] bg-linear-to-r from-[#2B87C2] to-[#1E6B9E]"
                    >
                        {isSubmitting ? (
                            <div className="flex items-center gap-2">
                                <></>
                                {isUploading ? "Uploading Files..." : "Raising Ticket..."}
                            </div>
                        ) : "Raise Ticket Now"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
