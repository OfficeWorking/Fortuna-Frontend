import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useUploadDocument } from "@/hooks/mutations/documentMutations";
import { useAuthStore } from "@/stores/auth";
import { closeModal } from "@/stores/modalStore";

export function NewFolderModal() {
    const [folderName, setFolderName] = useState("");
    const [isCreating, setIsCreating] = useState(false);
    const currentUser = useAuthStore((state) => state.currentUser);
    const uploadMutation = useUploadDocument();

    const handleCreate = async () => {
        if (!folderName.trim() || !currentUser) return;

        setIsCreating(true);

        try {
            // Create a placeholder file to establish the folder structure
            const placeholderContent = new Blob([''], { type: 'text/plain' });
            const placeholderFile = new File([placeholderContent], '.folder', { type: 'text/plain' });

            await uploadMutation.mutateAsync({
                file: placeholderFile,
                userId: currentUser.userId,
                userName: currentUser.fullName,
                folderName: folderName.trim(),
                uploadAction: "UPLOADS",
            });

            closeModal();
        } catch (error) {
            console.error("Failed to create folder:", error);
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="bg-white p-8 space-y-6">
            <h2 className="text-xl font-bold text-[#1E293B]">New Folder</h2>

            <Input
                placeholder="Untitled Folder"
                className="h-12 bg-white border-gray-200 rounded-xl px-4 text-base focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                autoFocus
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />

            <div className="flex items-center justify-end gap-6 pt-2">
                <button
                    onClick={closeModal}
                    className="text-[#2B87C2] font-bold hover:underline transition-all"
                    disabled={isCreating}
                >
                    Cancel
                </button>
                <button
                    onClick={handleCreate}
                    className="text-[#2B87C2] font-bold hover:underline transition-all disabled:opacity-50"
                    disabled={isCreating || !folderName.trim()}
                >
                    {isCreating ? 'Creating...' : 'Create'}
                </button>
            </div>
        </div>
    );
}
