import { useParams, useNavigate } from "react-router-dom";
import * as documentAPI from "@/api/documentAPI";
import { openModal } from "@/stores/modalStore";
import { toast } from "sonner";
import { CustomSpinner } from "@/components/shared/CustomSpinner";
import { DeleteConfirmationModal } from "@/components/features/Uploads/DeleteConfirmationModal";
import { DocumentsList } from "@/components/features/Uploads/DocumentsList";
import { UploadsHeader } from "@/components/features/Uploads/UploadsHeader";
import { useGetDocuments } from "@/hooks/queries/documentQueries";
import { useDeleteDocument, useSyncDocuments } from "@/hooks/mutations/documentMutations";
import { useAuthStore } from "@/stores/auth";
import { extractFoldersFromDocuments, extractFolderFromUrl, extractFileNameFromUrl } from "@/utils/documentUtils";
import { useMemo, useState } from "react";

export default function Uploads() {
    const { folderId } = useParams<{ folderId: string }>();
    const navigate = useNavigate();
    const currentUser = useAuthStore((state) => state.currentUser);
    const [searchQuery, setSearchQuery] = useState("");

    // Fetch documents
    const { data: documentsData, isLoading } = useGetDocuments(currentUser?.userId || "");
    const documents = documentsData?.data?.documents || [];

    // Mutations
    const deleteMutation = useDeleteDocument();
    const syncMutation = useSyncDocuments();

    // specific helper to safely decode folder names from URL params if needed
    // but here folderId is just the raw string from the path
    const currentFolderName = folderId ? decodeURIComponent(folderId) : null;

    // Process documents to get structure
    const { folders, currentFolderFiles } = useMemo(() => {
        const allFolders = extractFoldersFromDocuments(documents);

        // Filter files for current view
        let files = [];
        if (currentFolderName) {
            // Inside a folder: get files that match this folder name
            files = documents.filter((doc: any) => {
                const docFolder = extractFolderFromUrl(doc.documentUrl);
                return docFolder === currentFolderName && extractFileNameFromUrl(doc.documentUrl) !== '.folder';
            });
        } else {
            // Root view: get files that don't have a folder
            files = documents.filter((doc: any) => {
                const docFolder = extractFolderFromUrl(doc.documentUrl);
                return docFolder === null;
            });
        }

        // Apply search filter if exists
        if (searchQuery) {
            files = files.filter((f: any) =>
                f.documentName.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return { folders: allFolders, currentFolderFiles: files };
    }, [documents, currentFolderName, searchQuery]);

    const handleFolderClick = (name: string) => {
        navigate(`/uploads/${encodeURIComponent(name)}`);
    };

    const handleDelete = async (id: string, fileName: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!currentUser) return;

        openModal(
            <DeleteConfirmationModal
                itemName={fileName}
                onConfirm={async () => {
                    await deleteMutation.mutateAsync({ documentId: id, userId: currentUser.userId });
                }}
            />
        );
    };

    // For folders, we'd need to delete all files in it to "delete" the folder
    const handleDeleteFolder = async (folderName: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!currentUser) return;

        openModal(
            <DeleteConfirmationModal
                itemName={folderName}
                onConfirm={async () => {
                    // Find all files in this folder
                    const folderDocs = documents.filter((doc: any) =>
                        extractFolderFromUrl(doc.documentUrl) === folderName
                    );

                    // Delete sequentially (could be optimized to parallel or batch API)
                    for (const doc of folderDocs) {
                        await deleteMutation.mutateAsync({ documentId: doc.id, userId: currentUser.userId });
                    }
                }}
            />
        );
    };

    const handleDownload = async (key: string) => {
        if (!currentUser) return;
        try {
            const fileName = extractFileNameFromUrl(key);
            const res = await documentAPI.getDownloadUrl(key, currentUser.userId, fileName);
            if (res.data?.url) {
                // Use window.location.href for direct download since content-disposition is attachment
                window.location.href = res.data.url;
            }
        } catch (error) {
            console.error("Failed to get download URL:", error);
            // But since we implemented lazy delete, refreshing the list would be nice.
            toast.error("Failed to download file. It may have been removed.");
        }
    };

    return (
        <div className="space-y-6 relative">
            {isLoading && <CustomSpinner variant="modal" size={96} fixed={true} />}
            <UploadsHeader
                currentFolderName={currentFolderName}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                isSyncing={syncMutation.isPending}
                onSync={() => {
                    if (currentUser) {
                        syncMutation.mutate(currentUser.userId);
                    }
                }}
                folders={folders}
            />
            <DocumentsList
                currentFolderName={currentFolderName}
                folders={folders}
                files={currentFolderFiles}
                onFolderClick={handleFolderClick}
                onDeleteFolder={handleDeleteFolder}
                onDeleteFile={handleDelete}
                onDownloadFile={handleDownload}
            />
        </div>
    );
}
