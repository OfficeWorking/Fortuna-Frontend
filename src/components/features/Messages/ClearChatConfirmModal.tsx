import { Button } from "@/components/ui/button";
import { closeModal } from "@/stores/modalStore";
import { Trash2 } from "lucide-react";

interface ClearChatConfirmModalProps {
    onConfirm: () => void;
    partnerName: string;
}

export function ClearChatConfirmModal({ onConfirm, partnerName }: ClearChatConfirmModalProps) {
    const handleConfirm = () => {
        onConfirm();
        closeModal();
    };

    return (
        <div className="p-6 space-y-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <Trash2 className="h-6 w-6" />
            </div>
            
            <div className="space-y-2">
                <h3 className="text-lg font-bold text-gray-900">Clear Chat History</h3>
                <p className="text-sm text-gray-500">
                    Are you sure you want to clear your chat history with <span className="font-semibold">{partnerName}</span>?
                </p>
                <p className="text-xs text-red-500 font-medium">
                    This action will permanently delete your copy of this conversation's history. The other participant will still be able to see it.
                </p>
            </div>

            <div className="flex gap-3 justify-center pt-2">
                <Button
                    variant="outline"
                    onClick={closeModal}
                    className="h-10 border-gray-200"
                >
                    Cancel
                </Button>
                <Button
                    variant="destructive"
                    onClick={handleConfirm}
                    className="h-10 bg-red-600 hover:bg-red-700 text-white font-semibold"
                >
                    Yes, Clear Chat
                </Button>
            </div>
        </div>
    );
}
