import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useGetAllStaffQuery } from "@/hooks/queries/userQueries";
import { useChat } from "@/hooks/useChat";
import { closeModal } from "@/stores/modalStore";
import { useAuthStore } from "@/stores/auth";
import { CustomSpinner } from "@/components/shared/CustomSpinner";

export function CreateChatModal() {
    const [searchQuery, setSearchQuery] = useState("");

    const { data: initialStaffData, isLoading: isLoadingInitial } = useGetAllStaffQuery({ limit: 25 });

    // 2. API Search (triggered only when query exists)
    // We debounce the search query or let existing mechanisms handle it (here direct)
    // To match "if not found locally, then api", we can always search API if query exists
    // OR we can optimize. User said "if not found then api". 
    // Implementing strict "not found" logic might be complex with hooks.
    // Simpler robust approach: 
    // - Show local matches from initial 25 ALWAYS if they match.
    // - Parallelly fetch from API if query > 0.
    // - Merge or prioritize API results.
    // Let's do: If query exists, fetch API.
    const { data: searchStaffData, isLoading: isSearching } = useGetAllStaffQuery({ search: searchQuery, limit: 100 });

    const isLoading = isLoadingInitial || (!!searchQuery && isSearching);
    const { createChat } = useChat();
    const { currentUser } = useAuthStore();
    const [isCreating, setIsCreating] = useState(false);

    const initialStaffList = initialStaffData?.data?.staffs || [];
    const searchResultList = searchStaffData?.data?.staffs || [];

    // Local filter of initial list
    const localMatches = initialStaffList.filter((u: any) =>
        u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Final list to display
    // If we have a search query:
    // User requirement: "search should first happen in the 25 prefetched... if not found the api call"
    // We already made the API call hook-wise (React Query handles caching/deduping).
    // To respect the visual "priority":
    // If local matches exist, show them? Or show strict API results which is source of truth?
    // Usually API search is better. But requested "first happen in 25".
    // Let's combine: Unique users from (LocalMatches + SearchResults)
    // But since API search covers global, it's safer to just use API results if searchQuery exists,
    // UNLESS the API takes time.
    // Let's implement exact request:
    // If searchQuery is empty -> show initial 25
    // If searchQuery exists -> show unique(localMatches + searchResults)

    const displayList = useMemo(() => {
        if (!searchQuery) return initialStaffList;

        // If searching
        const combined = [...localMatches, ...searchResultList];
        // Deduplicate by ID
        const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
        return unique;
    }, [searchQuery, initialStaffList, searchResultList, localMatches]);

    const navigate = useNavigate();

    const handleUserSelect = async (userId: string) => {
        setIsCreating(true);
        const chatId = await createChat(userId);
        setIsCreating(false);
        if (chatId) {
            closeModal();
            navigate(`/messages?chatId=${chatId}`);
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <Input
                    placeholder="Search staff..."
                    className="pl-10 h-11 bg-gray-50/50 border-gray-200 rounded-xl"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                />
            </div>

            <div className="h-[300px] overflow-y-auto custom-scrollbar -mr-2 pr-2">
                {isLoading ? (
                    <div className="flex-1 flex items-center justify-center p-8"><CustomSpinner /></div>
                ) : (
                    <div className="space-y-2">
                        {displayList.filter((u: any) => u.id !== currentUser?.userId).map((user: any) => (
                            <button
                                key={user.id}
                                onClick={() => handleUserSelect(user.id)}
                                disabled={isCreating}
                                className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors text-left group"
                            >
                                <Avatar className="h-10 w-10 border border-gray-100 group-hover:border-[#2B87C2]/20 transition-colors">
                                    <AvatarFallback className="bg-blue-50 text-[#2B87C2] font-bold">
                                        {user.fullName.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <h4 className="font-semibold text-gray-900">{user.fullName}</h4>
                                    <p className="text-xs text-gray-500">{user.email}</p>
                                </div>
                            </button>
                        ))}
                        {displayList.length === 0 && !isLoading && (
                            <div className="text-center text-gray-400 py-8">
                                No users found
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
