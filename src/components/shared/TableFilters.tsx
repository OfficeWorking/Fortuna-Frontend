import * as React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export interface FilterOption {
    label: string;
    value: string;
}

export interface FilterConfig {
    key: string;
    placeholder: string;
    options: FilterOption[];
    className?: string;
}

interface TableFiltersProps {
    search: string;
    onSearchChange: (value: string) => void;
    filters: Record<string, string>;
    onFilterChange: (key: string, value: string) => void;
    filterConfigs?: FilterConfig[];
    searchPlaceholder?: string;
    searchClassName?: string;
    containerClassName?: string;
    rightContent?: React.ReactNode;
}

export function TableFilters({
    search,
    onSearchChange,
    filters,
    onFilterChange,
    filterConfigs = [],
    searchPlaceholder = "Search...",
    searchClassName = "w-full md:w-80",
    containerClassName = "flex flex-col md:flex-row gap-4 mb-6",
    rightContent
}: TableFiltersProps) {
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onSearchChange(e.target.value);
    };

    return (
        <div className={containerClassName}>
            <div className={`relative ${searchClassName}`}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder={searchPlaceholder}
                    value={search}
                    onChange={handleSearchChange}
                    className="pl-10 bg-white border-gray-200"
                />
            </div>
            
            {filterConfigs.map((config) => (
                <Select
                    key={config.key}
                    value={filters[config.key] || "all"}
                    onValueChange={(value) => onFilterChange(config.key, value === "all" ? "" : value)}
                >
                    <SelectTrigger className={`bg-white border-gray-200 ${config.className || "w-[180px]"}`}>
                        <SelectValue placeholder={config.placeholder} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All {config.placeholder}</SelectItem>
                        {config.options.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ))}

            {rightContent && (
                <div className="ml-auto">
                    {rightContent}
                </div>
            )}
        </div>
    );
}
