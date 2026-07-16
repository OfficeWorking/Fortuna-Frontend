import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface SelectClientStepProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    filteredClients: any[];
    myClients: any[];
    selectedClient: any;
    setSelectedClient: (client: any) => void;
}

export function SelectClientStep({
    searchQuery,
    setSearchQuery,
    filteredClients,
    myClients,
    selectedClient,
    setSelectedClient,
}: SelectClientStepProps) {

    // Logic to combine and filter clients
    const displayedClients = (() => {
        if (!searchQuery) {
            return myClients;
        }

        const lowerQuery = searchQuery.toLowerCase();

        // 1. Filter My Clients locally
        const localMatches = myClients && myClients.length && myClients?.filter(c =>
            c.fullName?.toLowerCase().includes(lowerQuery) ||
            c.email?.toLowerCase().includes(lowerQuery) ||
            c.companyName?.toLowerCase().includes(lowerQuery)
        ) || [];

        // 2. Get Global Search Results (exclude those already found locally)
        const localIds = new Set(localMatches.map(c => c.id));
        const globalMatches = filteredClients.filter(c => !localIds.has(c.id));

        return [...localMatches, ...globalMatches];
    })();

    // Auto-select if exact match and only one? 
    // Maybe better to avoid auto-select for now as it can be annoying in a mixed list.
    // Keeping it simple: Manual selection only.

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#1E293B]">Select Client</h3>
            <div className="relative mx-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 " />
                <Input
                    placeholder="Search client by name or email"
                    className="pl-10 h-12 bg-gray-50/50 border-gray-200 rounded-xl focus:ring-[#73C14F]"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                />
            </div>

            <div className="h-[300px] overflow-y-auto custom-scrollbar border border-gray-100 rounded-xl bg-white shadow-sm">
                {displayedClients.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                        {displayedClients.map((client) => {
                            const isSelected = selectedClient?.id === client.id;
                            return (
                                <button
                                    key={client.id}
                                    onClick={() => setSelectedClient(client)}
                                    className={`w-full px-4 py-3 text-left transition-colors flex items-center justify-between group 
                                        ${isSelected ? 'bg-[#73C14F]/10 hover:bg-[#73C14F]/20' : 'hover:bg-gray-50'}
                                    `}
                                >
                                    <div>
                                        <div className={`font-medium ${isSelected ? 'text-[#73C14F]' : 'text-gray-900 group-hover:text-gray-700'}`}>
                                            {client.fullName}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                            {client.companyName ? `${client.companyName} • ` : ''} {client.email}
                                        </div>
                                    </div>
                                    {isSelected && (
                                        <div className="w-2 h-2 rounded-full bg-[#73C14F]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                        <Search className="w-8 h-8 opacity-20" />
                        <p className="text-sm">No clients found</p>
                    </div>
                )}
            </div>
        </div>
    );
}
