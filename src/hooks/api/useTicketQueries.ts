import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import * as ticketAPI from "@/api/ticketAPI";
import type { TableStateParams } from "@/hooks/useTableState";
import type { TicketRequest } from "@/types";

export const useGetTicketsRaisedByQuery = (raisedById: string, tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["tickets", "raised-by", raisedById, tableParams],
        queryFn: () => ticketAPI.getTicketsRaisedBy(raisedById, tableParams),
        enabled: !!raisedById,
    });
};

export const useGetFilteredTicketsQuery = (filters: {
    category?: string;
    ticketStatus?: string;
    raisedById?: string;
}, tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["tickets", "filtered", filters, tableParams],
        queryFn: () => ticketAPI.getFilteredTickets(filters, tableParams),
    });
};

export const useGetAllTicketsQuery = (tableParams?: TableStateParams) => {
    return useQuery({
        queryKey: ["tickets", "all", tableParams],
        queryFn: () => ticketAPI.getAllTickets(tableParams),
    });
};

export const useCreateTicketMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (ticket: TicketRequest) => ticketAPI.createTicket(ticket),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["tickets"] });
            toast.success("Ticket created successfully!");
        },
        onError: (error: any) => {
            console.error("Ticket creation failed:", error);
            toast.error("Failed to create ticket");
        },
    });
};

export const useUpdateTicketMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ ticketId, status }: { ticketId: string; status: string }) =>
            ticketAPI.updateTicketStatus(ticketId, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["tickets"] });
            toast.success("Ticket updated successfully!");
        },
        onError: (error: any) => {
            console.error("Ticket update failed:", error);
            toast.error("Failed to update ticket status");
        },
    });
};
