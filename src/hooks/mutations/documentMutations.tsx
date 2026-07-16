import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import * as documentAPI from "../../api/documentAPI";
import type { DocumentMetadata, UploadPayload } from "@/types";

interface UploadDocumentParams {
    file: File;
    userId: string;
    userName: string;
    folderName?: string;
    uploadAction?: string;
}


export const useUploadDocument = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ file, userId, userName, folderName, uploadAction = "UPLOADS" }: UploadDocumentParams) => {
            // Step 1: Get presigned URL from backend
            const uploadPayload: UploadPayload = {
                userId,
                fileName: file.name,
                fileType: file.type,
                folderName,
                uploadAction,
            };
            console.log('payload', uploadPayload, userName, userId);
            const presignedResponse = await documentAPI.getPresignedUrl(uploadPayload);
            if (!presignedResponse || !presignedResponse.data) {
                throw new Error("Invalid response from server when retrieving upload URL");
            }
            const { url: presignedUrl, key: presignedKey } = presignedResponse.data;

            // Step 2: Upload file to DO Spaces
            await documentAPI.uploadToSpace(presignedUrl, file);

            // Step 3: Use the key returned from backend
            const key = presignedKey;

            // Step 4: Save document metadata to backend
            const metadata: DocumentMetadata = {
                documentName: file.name,
                documentUrl: key, // Store just the key, not full URL
                documentType: file.type,
                documentSize: file.size.toString(),
                uploadedById: userId,
                uploadedByName: userName,
            };

            const saveResponse = await documentAPI.saveDocumentMetadata([metadata]);
            return saveResponse;
        },
        onSuccess: () => {
            // Invalidate documents query to refetch
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success("Document uploaded successfully");
        },
    });
};

export const useDeleteDocument = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ documentId, userId }: { documentId: string; userId: string }) =>
            documentAPI.deleteDocument(documentId, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success("Document deleted successfully");
        },
    });
};

export const useSyncDocuments = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId: string) => documentAPI.syncDocuments(userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
        },
    });
};
