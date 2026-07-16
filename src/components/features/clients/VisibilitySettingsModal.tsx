import { Dialog, DialogContent, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { X } from "lucide-react";

interface VisibilitySettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    allowStaffViewByService: boolean;
    onSave: (allow: boolean) => void;
}

export function VisibilitySettingsModal({
    isOpen,
    onClose,
    allowStaffViewByService,
    onSave,
}: VisibilitySettingsModalProps) {
    const [enabled, setEnabled] = useState(allowStaffViewByService);

    const handleSave = () => {
        onSave(enabled);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-white rounded-xl">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <DialogTitle className="text-xl font-semibold text-gray-900">Visibility Settings</DialogTitle>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6">
                    <p className="text-gray-500 mb-6">Configure who can see the clients.</p>

                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-base font-medium text-gray-900">Allow staff to see clients by service</h4>
                            <p className="text-sm text-gray-500 mt-1">
                                Enable this to let staff view clients associated with their services.
                            </p>
                        </div>
                        <Switch
                            checked={enabled}
                            onCheckedChange={setEnabled}
                            className="data-[state=checked]:bg-green-500"
                        />
                    </div>
                </div>

                <DialogFooter className="px-6 py-4 bg-gray-50 flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose} className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50">
                        Cancel
                    </Button>
                    <Button onClick={handleSave} className="bg-gray-900 text-white hover:bg-gray-800">
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
