import { httpMethods } from "../constants/apiRequest";
import { getDocumentAPIUrl } from "../utils/apiUtils";
import { requestApi } from "./apiRequestClient";


import type { UploadPayload, DocumentMetadata } from "@/types";

export const getPresignedUrl = async (uploadPayload: UploadPayload) => {
    const reqObj = {
        url: `${getDocumentAPIUrl()}/get-presigned-url`,
        body: JSON.stringify({ uploadPayload }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// Upload file directly to DO Spaces using presigned URL
export const uploadToSpace = async (presignedUrl: string, file: File) => {
    const response = await fetch(presignedUrl, {
        method: "PUT",
        headers: {
            "Content-Type": file.type,
        },
        body: file,
    });

    if (!response.ok) {
        throw new Error(`Upload failed with status: ${response.status}`);
    }

    return response;
};

// Save document metadata after successful upload
export const saveDocumentMetadata = async (documents: DocumentMetadata[]) => {
    const reqObj = {
        url: `${getDocumentAPIUrl()}/`,
        body: JSON.stringify({ documents }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// Get all documents for a user
export const getDocumentsByUserId = async (userId: string) => {
    const reqObj = {
        url: `${getDocumentAPIUrl()}/get-by-user`,
        body: JSON.stringify({ userId }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

// Delete a document
export const deleteDocument = async (documentId: string, userId: string) => {
    const reqObj = {
        url: `${getDocumentAPIUrl()}/${documentId}`,
        method: httpMethods.DELETE,
        body: JSON.stringify({ userId }),
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const getDownloadUrl = async (key: string, userId: string, fileName?: string) => {
    const reqObj = {
        url: `${getDocumentAPIUrl()}/get-download-url`,
        body: JSON.stringify({ key, userId, fileName }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const syncDocuments = async (userId: string) => {
    const reqObj = {
        url: `${getDocumentAPIUrl()}/sync`,
        body: JSON.stringify({ userId }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};

export const deleteFileByKey = async (key: string) => {
    const reqObj = {
        url: `${getDocumentAPIUrl()}/delete-by-key`,
        body: JSON.stringify({ key }),
        method: httpMethods.POST,
        tokenRequired: true,
    };
    const res = await requestApi(reqObj);
    return await res.json();
};
