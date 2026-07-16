import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { fetchEmailTriggers, deleteEmailTrigger, triggerEmailNow } from "@/api/emailTriggerAPI";
import { fetchNotificationTriggers, deleteNotificationTrigger } from "@/api/notificationTriggerAPI";
import EmailTriggerModal from "@/components/features/admin/EmailTriggerModal";
import NotificationTriggerModal from "@/components/features/admin/NotificationTriggerModal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppTable } from "@/components/shared/AppTable";
import { getEmailTriggerColumns, getNotifTriggerColumns } from "@/constants/emailTriggerConstants";

import EmailLogsTable from "@/components/features/admin/EmailLogsTable";
import NotificationLogsTable from "@/components/features/admin/NotificationLogsTable";
import SmtpSettingsForm from "@/components/features/admin/SmtpSettingsForm";

export default function EmailTriggers() {
    const [activeTab, setActiveTab] = useState("emails");

    // Email state
    const [triggers, setTriggers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTrigger, setEditingTrigger] = useState<any | null>(null);

    // Notification state
    const [notifTriggers, setNotifTriggers] = useState<any[]>([]);
    const [isNotifLoading, setIsNotifLoading] = useState(true);
    const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
    const [editingNotifTrigger, setEditingNotifTrigger] = useState<any | null>(null);

    // Search & sort state for emails
    const [emailSearch, setEmailSearch] = useState("");
    const [emailSortBy, setEmailSortBy] = useState("");
    const [emailSortOrder, setEmailSortOrder] = useState<"asc" | "desc" | "">("");

    // Search & sort state for notifications
    const [notifSearch, setNotifSearch] = useState("");
    const [notifSortBy, setNotifSortBy] = useState("");
    const [notifSortOrder, setNotifSortOrder] = useState<"asc" | "desc" | "">("");

    const loadTriggers = async () => {
        try {
            setIsLoading(true);
            const res = await fetchEmailTriggers();
            if (res.ok) {
                const data = await res.json();
                setTriggers(data.data || []);
            }
        } catch (error) {
            toast.error("Failed to load email triggers.");
        } finally {
            setIsLoading(false);
        }
    };

    const loadNotifTriggers = async () => {
        try {
            setIsNotifLoading(true);
            const res = await fetchNotificationTriggers();
            if (res.ok) {
                const data = await res.json();
                setNotifTriggers(data.data || []);
            }
        } catch (error) {
            toast.error("Failed to load notification triggers.");
        } finally {
            setIsNotifLoading(false);
        }
    };

    useEffect(() => {
        loadTriggers();
        loadNotifTriggers();
    }, []);

    const handleDelete = async (id: string, type: 'email' | 'notif') => {
        if (!confirm("Are you sure you want to delete this trigger?")) return;
        try {
            if (type === 'email') {
                await deleteEmailTrigger(id);
                toast.success("Email Trigger deleted successfully.");
                loadTriggers();
            } else {
                await deleteNotificationTrigger(id);
                toast.success("Notification Trigger deleted successfully.");
                loadNotifTriggers();
            }
        } catch (e) {
            toast.error("Failed to delete trigger.");
        }
    };

    const handleManualTrigger = async (trigger: any) => {
        try {
            toast.loading("Triggering email...", { id: "trigger-email" });
            const targetEmail = prompt("Enter an email address to send this test trigger to:", "admin@example.com");
            if (!targetEmail) {
                toast.dismiss("trigger-email");
                return;
            }

            const payload = {
                templateId: trigger.templateId,
                toEmail: targetEmail,
                variables: trigger.templateData || { "First Name": "Test User" }
            };

            const res = await triggerEmailNow(payload);
            if (!res.ok) throw new Error("Failed");
            toast.success("Email triggered successfully!", { id: "trigger-email" });
        } catch (e) {
            toast.error("Failed to manually trigger email.", { id: "trigger-email" });
        }
    };

    const handleDuplicate = (trigger: any, type: 'email' | 'notif') => {
        const duplicatedTrigger = { ...trigger };
        delete duplicatedTrigger.id;
        duplicatedTrigger.triggerName = `${trigger.triggerName} (Copy)`;
        
        if (type === 'email') {
            setEditingTrigger(duplicatedTrigger);
            setIsModalOpen(true);
        } else {
            setEditingNotifTrigger(duplicatedTrigger);
            setIsNotifModalOpen(true);
        }
    };

    const emailColumns = getEmailTriggerColumns(
        handleManualTrigger,
        (item) => {
            setEditingTrigger(item);
            setIsModalOpen(true);
        },
        (item) => handleDuplicate(item, 'email'),
        (id) => handleDelete(id, 'email')
    );

    const notifColumns = getNotifTriggerColumns(
        (item) => {
            setEditingNotifTrigger(item);
            setIsNotifModalOpen(true);
        },
        (item) => handleDuplicate(item, 'notif'),
        (id) => handleDelete(id, 'notif')
    );

    // email filter & sort
    const filteredEmailTriggers = triggers.filter(t => {
        if (!emailSearch) return true;
        const lower = emailSearch.toLowerCase();
        return (
            (t.section || "").toLowerCase().includes(lower) ||
            (t.triggerName || "").toLowerCase().includes(lower) ||
            (Array.isArray(t.triggeredTo) ? t.triggeredTo.join(", ") : "").toLowerCase().includes(lower)
        );
    });

    const sortedEmailTriggers = [...filteredEmailTriggers].sort((a, b) => {
        if (!emailSortBy || !emailSortOrder) return 0;
        let valA = a[emailSortBy];
        let valB = b[emailSortBy];

        if (emailSortBy === 'triggeredTo') {
            valA = Array.isArray(valA) ? valA.join(", ") : "";
            valB = Array.isArray(valB) ? valB.join(", ") : "";
        } else if (emailSortBy === 'isActive') {
            valA = valA ? 1 : 0;
            valB = valB ? 1 : 0;
        }

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return emailSortOrder === "asc" ? -1 : 1;
        if (valA > valB) return emailSortOrder === "asc" ? 1 : -1;
        return 0;
    });

    // notification filter & sort
    const filteredNotifTriggers = notifTriggers.filter(t => {
        if (!notifSearch) return true;
        const lower = notifSearch.toLowerCase();
        return (
            (t.section || "").toLowerCase().includes(lower) ||
            (t.triggerName || "").toLowerCase().includes(lower) ||
            (Array.isArray(t.triggeredTo) ? t.triggeredTo.join(", ") : "").toLowerCase().includes(lower)
        );
    });

    const sortedNotifTriggers = [...filteredNotifTriggers].sort((a, b) => {
        if (!notifSortBy || !notifSortOrder) return 0;
        let valA = a[notifSortBy];
        let valB = b[notifSortBy];

        if (notifSortBy === 'triggeredTo') {
            valA = Array.isArray(valA) ? valA.join(", ") : "";
            valB = Array.isArray(valB) ? valB.join(", ") : "";
        } else if (notifSortBy === 'isActive') {
            valA = valA ? 1 : 0;
            valB = valB ? 1 : 0;
        }

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return notifSortOrder === "asc" ? -1 : 1;
        if (valA > valB) return notifSortOrder === "asc" ? 1 : -1;
        return 0;
    });

    return (
        <div className="p-2 w-full flex-1 min-h-0 overflow-hidden space-y-8 flex flex-col">
            <div className="flex justify-between items-end shrink-0">
                <div>
                    <h1 className="text-3xl font-extrabold bg-gradient-to-r from-[#2B87C2] to-[#73C14F] text-transparent bg-clip-text mb-2">Automated Events</h1>
                    <p className="text-sm text-gray-500 font-medium">Manage email and notification triggers</p>
                </div>
                {activeTab === "emails" ? (
                    <Button 
                        onClick={() => { setEditingTrigger(null); setIsModalOpen(true); }}
                        className="bg-linear-to-r from-[#2B87C2] to-[#73C14F] hover:opacity-90 text-white rounded-xl shadow-lg transition-all font-semibold px-6"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Create Email Trigger
                    </Button>
                ) : activeTab === "notifications" ? (
                    <Button 
                        onClick={() => { setEditingNotifTrigger(null); setIsNotifModalOpen(true); }}
                        className="bg-linear-to-r from-[#2B87C2] to-[#73C14F] hover:opacity-90 text-white rounded-xl shadow-lg transition-all font-semibold px-6"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Create Notification Trigger
                    </Button>
                ) : null}
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 min-h-0 flex flex-col">
                <div className="overflow-x-auto pb-2 custom-scrollbar shrink-0">
                    <TabsList className="mb-4 bg-gray-50/80 p-1.5 rounded-xl inline-flex min-w-max">
                        <TabsTrigger 
                            value="emails"
                            className="px-6 py-2.5 rounded-lg text-sm font-semibold data-[state=active]:bg-white data-[state=active]:text-[#2B87C2] data-[state=active]:shadow-sm transition-all text-gray-500"
                        >
                            Email Triggers
                        </TabsTrigger>
                        <TabsTrigger 
                            value="notifications"
                            className="px-6 py-2.5 rounded-lg text-sm font-semibold data-[state=active]:bg-white data-[state=active]:text-[#2B87C2] data-[state=active]:shadow-sm transition-all text-gray-500"
                        >
                            In-App Notifications
                        </TabsTrigger>
                        <TabsTrigger 
                            value="email_logs"
                            className="px-6 py-2.5 rounded-lg text-sm font-semibold data-[state=active]:bg-white data-[state=active]:text-[#2B87C2] data-[state=active]:shadow-sm transition-all text-gray-500"
                        >
                            Email Logs
                        </TabsTrigger>
                        <TabsTrigger 
                            value="notification_logs"
                            className="px-6 py-2.5 rounded-lg text-sm font-semibold data-[state=active]:bg-white data-[state=active]:text-[#2B87C2] data-[state=active]:shadow-sm transition-all text-gray-500"
                        >
                            Notification Logs
                        </TabsTrigger>
                        <TabsTrigger 
                            value="smtp_settings"
                            className="px-6 py-2.5 rounded-lg text-sm font-semibold data-[state=active]:bg-white data-[state=active]:text-[#2B87C2] data-[state=active]:shadow-sm transition-all text-gray-500"
                        >
                            SMTP Settings
                        </TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="emails" className="focus:outline-none flex-1 min-h-0 flex flex-col">
                    <div className="flex-1 min-h-0 flex flex-col">
                        <AppTable
                            isLoading={isLoading}
                            isFetching={isLoading}
                            data={sortedEmailTriggers}
                            columns={emailColumns}
                            emptyMessage="No triggers configured yet."
                            search={emailSearch}
                            onSearchChange={setEmailSearch}
                            searchPlaceholder="Search email triggers..."
                            onSort={(key, direction) => {
                                setEmailSortBy(key);
                                setEmailSortOrder(direction);
                            }}
                            sortBy={emailSortBy}
                            sortOrder={emailSortOrder}
                        />
                    </div>
                </TabsContent>

                <TabsContent value="notifications" className="focus:outline-none flex-1 min-h-0 flex flex-col">
                    <div className="flex-1 min-h-0 flex flex-col">
                        <AppTable
                            isLoading={isNotifLoading}
                            isFetching={isNotifLoading}
                            data={sortedNotifTriggers}
                            columns={notifColumns}
                            emptyMessage="No triggers configured yet."
                            search={notifSearch}
                            onSearchChange={setNotifSearch}
                            searchPlaceholder="Search notification triggers..."
                            onSort={(key, direction) => {
                                setNotifSortBy(key);
                                setNotifSortOrder(direction);
                            }}
                            sortBy={notifSortBy}
                            sortOrder={notifSortOrder}
                        />
                    </div>
                </TabsContent>

                <TabsContent value="email_logs" className="focus:outline-none flex-1 min-h-0 flex flex-col">
                    <EmailLogsTable />
                </TabsContent>

                <TabsContent value="notification_logs" className="focus:outline-none flex-1 min-h-0 flex flex-col">
                    <NotificationLogsTable />
                </TabsContent>

                <TabsContent value="smtp_settings" className="focus:outline-none flex-1 min-h-0 flex flex-col">
                    <SmtpSettingsForm />
                </TabsContent>
            </Tabs>

            <EmailTriggerModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                triggerData={editingTrigger}
                onSuccess={loadTriggers}
            />

            <NotificationTriggerModal 
                isOpen={isNotifModalOpen} 
                onClose={() => setIsNotifModalOpen(false)} 
                triggerData={editingNotifTrigger}
                onSuccess={loadNotifTriggers}
            />
        </div>
    );
}

