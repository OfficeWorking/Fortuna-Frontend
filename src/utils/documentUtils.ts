/**
 * Utility functions for working with document URLs
 */

export interface FolderInfo {
    name: string;
    documentCount: number;
}

/**
 * Extracts folder name from a document URL
 * URL format: userId/folderName/timestamp_filename OR userId/uploads/timestamp_filename
 * Returns null for root-level uploads
 */
export const extractFolderFromUrl = (documentUrl: string): string | null => {
    if (!documentUrl) return null;

    const parts = documentUrl.split('/');

    // Expected format: userId/folderName/filename or userId/uploads/filename
    if (parts.length >= 3) {
        const potentialFolder = parts[1];

        // If the second part is "uploads", it's a root-level document
        if (potentialFolder === 'uploads') {
            return null;
        }

        return potentialFolder;
    }

    return null;
};

/**
 * Groups documents by folder name
 * Returns a map of folder names to document arrays
 */
export const groupDocumentsByFolder = (documents: any[]) => {
    const folderMap = new Map<string | null, any[]>();

    documents.forEach((doc) => {
        const folderName = extractFolderFromUrl(doc.documentUrl);

        if (!folderMap.has(folderName)) {
            folderMap.set(folderName, []);
        }

        folderMap.get(folderName)!.push(doc);
    });

    return folderMap;
};

/**
 * Gets unique folders from documents
 */
export const extractFoldersFromDocuments = (documents: any[]): FolderInfo[] => {
    const folderMap = groupDocumentsByFolder(documents);
    const folders: FolderInfo[] = [];

    folderMap.forEach((docs, folderName) => {
        if (folderName !== null) {
            // Filter out the .folder placeholder file
            const realDocs = docs.filter(doc => extractFileNameFromUrl(doc.documentUrl) !== '.folder');

            folders.push({
                name: folderName,
                documentCount: realDocs.length,
            });
        }
    });

    return folders.sort((a, b) => a.name.localeCompare(b.name));
};

/**
 * Gets file name from document URL
 */
export const extractFileNameFromUrl = (documentUrl: string): string => {
    const parts = documentUrl.split('/');
    const filename = parts[parts.length - 1];

    // Remove timestamp prefix (format: timestamp_filename)
    const underscoreIndex = filename.indexOf('_');
    if (underscoreIndex > 0) {
        return filename.substring(underscoreIndex + 1);
    }

    return filename;
};

/**
 * Formats file size from bytes to human-readable format
 */
export const formatFileSize = (bytes: string | number): string => {
    const size = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;

    if (isNaN(size)) return 'Unknown';

    const units = ['B', 'KB', 'MB', 'GB'];
    let unitIndex = 0;
    let fileSize = size;

    while (fileSize >= 1024 && unitIndex < units.length - 1) {
        fileSize /= 1024;
        unitIndex++;
    }

    return `${fileSize.toFixed(1)} ${units[unitIndex]}`;
};

/**
 * Constructs the public URL for a document key
 */
export const getDocumentPublicUrl = (key: string): string => {
    if (!key) return '';
    if (key.startsWith('http')) return key;
    const endpoint = import.meta.env.VITE_SPACES_ENDPOINT;
    const bucket = import.meta.env.VITE_SPACES_BUCKET_NAME;
    const cleanEndpoint = endpoint ? endpoint.replace(/^https?:\/\//, "") : "";
    return `https://${bucket}.${cleanEndpoint}/${key}`;
};
