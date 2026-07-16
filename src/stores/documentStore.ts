import { create } from 'zustand';

interface UploadProgress {
    [fileId: string]: number;
}

interface DocumentStore {
    uploadProgress: UploadProgress;
}

export const useDocumentStore = create<DocumentStore>(() => ({
    uploadProgress: {},
}));

export const setUploadProgress = (fileId: string, progress: number) =>
    useDocumentStore.setState((state) => ({
        uploadProgress: { ...state.uploadProgress, [fileId]: progress },
    }));

export const clearUploadProgress = (fileId: string) =>
    useDocumentStore.setState((state) => {
        const { [fileId]: _, ...rest } = state.uploadProgress;
        return { uploadProgress: rest };
    });
