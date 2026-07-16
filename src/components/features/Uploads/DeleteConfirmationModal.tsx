import { Button } from "@/components/ui/button";
import { closeModal } from "@/stores/modalStore";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteConfirmationModalProps {
    itemName: string;
    onConfirm: () => Promise<void>;
}

export function DeleteConfirmationModal({ itemName, onConfirm }: DeleteConfirmationModalProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await onConfirm();
            closeModal();
        } catch (error) {
            console.error("Delete failed:", error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="bg-white p-8 space-y-6">
            <div className="flex items-center gap-4 text-[#1E293B]">
                <div className="bg-red-50 p-3 rounded-full">
                    <Trash2 className="text-red-500" size={24} />
                </div>
                <h2 className="text-xl font-bold">Delete Item</h2>
            </div>

            <p className="text-gray-600">
                Are you sure you want to delete <span className="font-bold text-gray-800">"{itemName}"</span>?
                <br />
                This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 pt-4">
                <Button
                    variant="outline"
                    onClick={closeModal}
                    className="font-bold border-gray-200 text-gray-700 hover:bg-gray-50 h-10 px-6 rounded-xl"
                    disabled={isDeleting}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleDelete}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold h-10 px-6 rounded-xl shadow-sm transition-all disabled:opacity-50 gap-2"
                    disabled={isDeleting}
                >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                </Button>
            </div>
        </div>
    );
}
