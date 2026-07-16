import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useGetConfigQuery, useSetConfigMutation } from "@/hooks/queries/configQueries";
import { toast } from "sonner";

export default function SmtpSettingsForm() {
    const [user, setUser] = useState("");
    const [pass, setPass] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Fetch existing SMTP config
    const { data: smtpConfigData, isLoading } = useGetConfigQuery("ms_smtp_config");
    const setConfigMutation = useSetConfigMutation();

    useEffect(() => {
        if (smtpConfigData?.data?.value) {
            setUser(smtpConfigData.data.value.user || "");
            setPass(smtpConfigData.data.value.pass || "");
        }
    }, [smtpConfigData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await setConfigMutation.mutateAsync({
                key: "ms_smtp_config",
                value: { user, pass }
            });
            toast.success("SMTP Settings updated successfully!");
        } catch (error) {
            toast.error("Failed to update SMTP Settings.");
        }
    };

    if (isLoading) {
        return (
            <div className="bg-white rounded-3xl p-8 border border-gray-100 flex items-center justify-center h-[300px]">
                <Loader2 className="w-8 h-8 animate-spin text-[#2B87C2]" />
            </div>
        );
    }

    return (
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] max-w-xl">
            <h2 className="text-xl font-bold text-[#1E293B] mb-1">Microsoft SMTP Settings</h2>
            <p className="text-sm text-gray-500 mb-6">
                Configure the Microsoft Exchange / SMTP account details used to send out automated emails.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* SMTP User / Email */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1E293B]">SMTP User (Email Address)*</label>
                    <Input
                        type="email"
                        placeholder="e.g. sender@company.com"
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                        required
                        className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                    />
                </div>

                {/* SMTP Password */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1E293B]">SMTP Password / App Password*</label>
                    <div className="relative">
                        <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••••••••••"
                            value={pass}
                            onChange={(e) => setPass(e.target.value)}
                            required
                            className="h-12 bg-white border-gray-200 rounded-xl px-4 pr-12 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {/* Submit button */}
                <div className="pt-4 border-t border-gray-50 flex justify-end">
                    <Button
                        type="submit"
                        disabled={setConfigMutation.isPending}
                        className="h-12 px-8 bg-linear-to-r from-[#2B87C2] to-[#73C14F] text-white hover:opacity-90 font-bold rounded-xl shadow-md border-none min-w-[150px]"
                    >
                        {setConfigMutation.isPending ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            "Save Settings"
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
