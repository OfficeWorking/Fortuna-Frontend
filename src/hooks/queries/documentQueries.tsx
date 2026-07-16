import { useQuery } from "@tanstack/react-query";
import * as documentAPI from "../../api/documentAPI";

/**
 * Hook to get all documents for a user
 */
export const useGetDocuments = (userId: string) => {
    return useQuery({
        queryKey: ['documents', userId],
        queryFn: () => documentAPI.getDocumentsByUserId(userId),
        enabled: !!userId,
    });
};
