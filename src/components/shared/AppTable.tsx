import * as React from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CustomSpinner } from "@/components/shared/CustomSpinner";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { AppTablePagination } from "./AppTablePagination";
import { openModal } from "@/stores/modalStore";
import { GenerateReportModal } from "../features/reports/GenerateReportModal";
import { useGetReportConfigsQuery } from "@/hooks/queries/useReportQueries";
import { FileOutput } from "lucide-react";
import { toast } from "sonner";

const extractTextFromReactNode = (node: any): string => {
    if (node === null || node === undefined) return "";
    if (typeof node === "string" || typeof node === "number" || typeof node === "boolean") {
        return String(node);
    }
    if (Array.isArray(node)) {
        return node.map(extractTextFromReactNode).join(" ").trim();
    }
    if (typeof node === "object" && node.props) {
        if (node.props.children) {
            return extractTextFromReactNode(node.props.children);
        }
    }
    return "";
};

export interface ColumnDef<T> {
    id?: string;
    header: string | React.ReactNode;
    accessorKey?: keyof T;
    cell?: (item: T) => React.ReactNode;
    headerClassName?: string;
    cellClassName?: string;
    gridWidth?: string;
    sortable?: boolean;
    sortKey?: string;
    exportValue?: (item: T) => string;
}

export interface TableFilterConfig {
    key: string;
    placeholder: string;
    options: { label: string; value: string }[];
}

interface AppTableProps<T> {
    data: T[];
    columns: ColumnDef<T>[];
    className?: string; // For the Table itself
    containerClassName?: string; // For the Table component's inner container
    striped?: boolean;
    emptyMessage?: string | React.ReactNode;
    isFetching?: boolean;
    isLoading?: boolean;

    // Sorting
    onSort?: (key: string, direction: "asc" | "desc" | "") => void;
    sortBy?: string;
    sortOrder?: "asc" | "desc" | "";

    // Modals
    isModal?: boolean;

    // Search & Filters
    search?: string;
    onSearchChange?: (value: string) => void;
    searchPlaceholder?: string;
    filters?: Record<string, string>;
    onFilterChange?: (key: string, value: string) => void;
    onClearFilters?: () => void;
    filterConfigs?: TableFilterConfig[];

    // Pagination
    pagination?: {
        currentPage: number;
        totalPages: number;
        limit: number;
        onPageChange: (page: number) => void;
        onLimitChange: (limit: number) => void;
    };

    // Reporting
    tableName?: string;
    fetchFullData?: () => Promise<T[]>;

    // Events
    onRowClick?: (item: T) => void;
}

export function AppTable<T>({
    data,
    columns,
    className,
    containerClassName = "overflow-visible custom-scrollbar",
    striped = false,
    emptyMessage,
    onSort,
    sortBy,
    sortOrder,
    isModal = false,
    search,
    onSearchChange,
    searchPlaceholder = "Search...",
    filters,
    onFilterChange,
    onClearFilters,
    filterConfigs,
    pagination,
    tableName,
    fetchFullData,
    onRowClick,
    isFetching,
    isLoading,
}: AppTableProps<T>) {

    const [hiddenColumnIds, setHiddenColumnIds] = React.useState<Set<string>>(new Set());
    const [localSearch, setLocalSearch] = React.useState(search || "");
    const [isExporting, setIsExporting] = React.useState(false);


    React.useEffect(() => {
        setLocalSearch(search || "");
    }, [search]);

    React.useEffect(() => {
        const handler = setTimeout(() => {
            if (onSearchChange && localSearch !== (search || "")) {
                onSearchChange(localSearch);
            }
        }, 500);
        return () => clearTimeout(handler);
    }, [localSearch, onSearchChange, search]);

    const { data: reportConfigs } = useGetReportConfigsQuery();
    const isReportingEnabled = React.useMemo(() => {
        if (!tableName) return false;
        if (!reportConfigs) return true; // Default to true if undefined/loading
        // If config exists, use it. If not, default to true
        const config = reportConfigs.find((c: any) => c.tableName === tableName);
        return config ? config.isReportingEnabled : true;
    }, [tableName, reportConfigs]);

    const activeColumns = columns.map((col, idx) => ({
        ...col,
        colId: col.id || (col.accessorKey as string) || `col-${idx}`
    })).filter(col => !hiddenColumnIds.has(col.colId));

    const hasToolbar = onSearchChange || (filterConfigs && filterConfigs.length > 0) || columns.length > 0;

    return (
        <div className={cn("flex flex-col flex-1 min-h-0 w-full max-h-[650px]", !isModal && "px-2 py-2 sm:px-4 mx-auto")}>
            {/* Toolbar Header */}
            {hasToolbar && (
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4 shrink-0">
                    <div className="flex flex-wrap gap-4 items-center w-full md:w-auto">
                        {onSearchChange && (
                            <div className="relative w-full md:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder={searchPlaceholder}
                                    value={localSearch}
                                    onChange={(e) => setLocalSearch(e.target.value)}
                                    className="pl-10 bg-white border-gray-200"
                                />
                            </div>
                        )}
                    </div>

                    <div className="ml-auto flex items-center gap-2">
                        {filterConfigs && filterConfigs.length > 0 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" className="bg-white border-gray-200 shadow-sm h-8 px-3 gap-2 text-xs rounded-full">
                                        <Filter className="h-4 w-4 text-gray-500" />
                                        Filter
                                        {Object.keys(filters || {}).filter(k => filters?.[k]).length > 0 && (
                                            <span className="ml-1 bg-[#2B87C2] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                                                {Object.keys(filters || {}).filter(k => filters?.[k]).length}
                                            </span>
                                        )}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-[200px] max-h-[400px] overflow-y-auto">
                                    <div className="flex items-center justify-between px-2 py-1.5 text-sm font-semibold">
                                        Filters
                                        {Object.keys(filters || {}).filter(k => filters?.[k]).length > 0 && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 px-2 py-0 text-xs text-red-500 hover:text-red-700"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (onClearFilters) {
                                                        onClearFilters();
                                                    } else if (onFilterChange) {
                                                        filterConfigs.forEach(c => onFilterChange(c.key, ""));
                                                    }
                                                }}
                                            >
                                                <X className="h-3 w-3 mr-1" />
                                                Clear
                                            </Button>
                                        )}
                                    </div>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (onClearFilters) {
                                                onClearFilters();
                                            } else if (onFilterChange) {
                                                filterConfigs.forEach(c => onFilterChange(c.key, ""));
                                            }
                                        }}
                                        className="cursor-pointer"
                                    >
                                        None
                                    </DropdownMenuItem>

                                    {filterConfigs.map((config) => (
                                        <React.Fragment key={config.key}>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuLabel className="text-xs text-gray-500 font-medium">
                                                {config.placeholder}
                                            </DropdownMenuLabel>
                                            {config.options.map(opt => {
                                                const currentVal = filters?.[config.key] || "";
                                                const selectedValues = currentVal ? currentVal.split(',') : [];
                                                const optVals = opt.value.split(',');
                                                const isSelected = optVals.some(v => selectedValues.includes(v));

                                                return (
                                                    <DropdownMenuCheckboxItem
                                                        key={opt.value}
                                                        checked={isSelected}
                                                        onCheckedChange={(checked) => {
                                                            if (onFilterChange) {
                                                                let newValues = [...selectedValues];
                                                                if (checked) {
                                                                    optVals.forEach(v => {
                                                                        if (!newValues.includes(v)) newValues.push(v);
                                                                    });
                                                                } else {
                                                                    newValues = newValues.filter(v => !optVals.includes(v));
                                                                }
                                                                onFilterChange(config.key, newValues.join(','));
                                                            }
                                                        }}
                                                    >
                                                        {opt.label}
                                                    </DropdownMenuCheckboxItem>
                                                );
                                            })}
                                        </React.Fragment>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="bg-white border-gray-200 shadow-sm h-8 px-3 text-xs rounded-full">
                                    Columns <ChevronDown className="ml-2 h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-[200px]">
                                {columns.filter(c => typeof c.header === "string" && c.header.trim() !== "").map((col, idx) => {
                                    const colId = col.id || (col.accessorKey as string) || `col-${idx}`;
                                    const label = col.header as string;
                                    return (
                                        <DropdownMenuCheckboxItem
                                            key={colId}
                                            className="capitalize"
                                            checked={!hiddenColumnIds.has(colId)}
                                            onCheckedChange={(checked) => {
                                                setHiddenColumnIds(prev => {
                                                    const newSet = new Set(prev);
                                                    if (checked) newSet.delete(colId);
                                                    else newSet.add(colId);
                                                    return newSet;
                                                });
                                            }}
                                        >
                                            {label}
                                        </DropdownMenuCheckboxItem>
                                    );
                                })}
                            </DropdownMenuContent>
                        </DropdownMenu>
                        {tableName && isReportingEnabled && (
                            <Button
                                variant="outline"
                                className="bg-white border-gray-200 shadow-sm h-8 px-3 text-xs rounded-full gap-2 text-[#2B87C2]"
                                disabled={isExporting}
                                onClick={async () => {
                                    setIsExporting(true);
                                    let exportData = data;
                                    if (fetchFullData) {
                                        try {
                                            exportData = await fetchFullData();
                                        } catch (error) {
                                            console.error("Failed to fetch full data for report:", error);
                                            toast.error("Failed to fetch all data. Generating report with current page data instead.");
                                        }
                                    }
                                    setIsExporting(false);

                                    const colsForReport = activeColumns
                                        .filter(c => {
                                            const headerText = extractTextFromReactNode(c.header).trim();
                                            if (!headerText) return false;
                                            if (headerText.toLowerCase() === "actions" || headerText.toLowerCase() === "action") {
                                                return false;
                                            }
                                            return true;
                                        })
                                        .map(c => {
                                            const headerText = extractTextFromReactNode(c.header).trim();
                                            let exportVal = c.exportValue;
                                            if (!exportVal && !c.accessorKey && c.cell) {
                                                exportVal = (item: any) => {
                                                    try {
                                                        const cellNode = c.cell ? c.cell(item) : "";
                                                        return extractTextFromReactNode(cellNode);
                                                    } catch (e) {
                                                        return "";
                                                    }
                                                };
                                            }
                                            return {
                                                header: headerText,
                                                accessorKey: c.accessorKey as string,
                                                exportValue: exportVal
                                            };
                                        });
                                    openModal(
                                        <GenerateReportModal tableName={tableName} data={exportData} columns={colsForReport} />,
                                        "Generate Report",
                                        "Select format to download the visible data",
                                        "500px"
                                    );
                                }}
                            >
                                <FileOutput className="w-4 h-4" />
                                {isExporting ? "Fetching..." : "Generate Report"}
                            </Button>
                        )}
                    </div>
                </div>
            )}

            {/* Table Area */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col flex-1 relative min-h-0 w-full">
                {(isLoading || isFetching) && (
                    <CustomSpinner variant="modal" size={96} fixed={true} />
                )}
                <div className="flex-1 overflow-auto custom-scrollbar">
                    <Table className={cn("relative min-w-max w-full", className)} containerClassName={containerClassName}>
                        <TableHeader className="bg-[#1E293B] sticky top-0 z-10 w-full">
                            <TableRow className="hover:bg-transparent w-full border-none">
                                {activeColumns.map((column, idx) => {
                                    const isSortable = column.sortable && (column.sortKey || column.accessorKey);
                                    const sortKey = column.sortKey || (column.accessorKey as string);
                                    const isSorted = sortBy === sortKey;

                                    return (
                                        <TableHead
                                            key={idx}
                                            className={cn(
                                                "py-3 px-4 xl:py-4 xl:px-6 font-bold text-white uppercase text-[10px] xl:text-[11px] tracking-wider sticky top-0 z-20 bg-[#1E293B] border-none",
                                                isSortable && "cursor-pointer hover:bg-[#334155] select-none",
                                                column.headerClassName
                                            )}
                                            onClick={() => {
                                                if (isSortable && onSort) {
                                                    let newDirection: "asc" | "desc" | "" = "asc";
                                                    let newSortKey = sortKey;

                                                    if (isSorted) {
                                                        if (sortOrder === "asc") {
                                                            newDirection = "desc";
                                                        } else {
                                                            newDirection = "";
                                                            newSortKey = ""; // Clear sort key on 3rd click
                                                        }
                                                    }
                                                    onSort(newSortKey, newDirection);
                                                }
                                            }}
                                        >
                                            <div className="flex items-center gap-1">
                                                {column.header}
                                                {isSortable && (
                                                    <span className="text-gray-400">
                                                        {isSorted ? (
                                                            sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-white" /> : <ArrowDown className="w-3 h-3 text-white" />
                                                        ) : (
                                                            <ArrowUpDown className="w-3 h-3 text-gray-400" />
                                                        )}
                                                    </span>
                                                )}
                                            </div>
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        </TableHeader>
                        <TableBody className="w-full">
                            {data.length === 0 ? (
                                <TableRow className="w-full hover:bg-transparent">
                                    <TableCell colSpan={activeColumns.length} className="h-64 text-center text-gray-500 align-middle">
                                        {!isLoading && (emptyMessage || "No data available")}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data.map((item, rowIdx) => (
                                    <TableRow
                                        key={rowIdx}
                                        className={cn(
                                            "border-b border-gray-100 hover:bg-gray-50/50 transition-colors",
                                            striped && "odd:bg-white even:bg-gray-50/30",
                                            onRowClick && "cursor-pointer"
                                        )}
                                        onClick={() => onRowClick && onRowClick(item)}
                                    >
                                        {activeColumns.map((column, colIdx) => (
                                            <TableCell
                                                key={colIdx}
                                                className={cn("py-2.5 px-4 xl:py-3 xl:px-6 text-xs xl:text-sm font-medium text-[#334155] break-words whitespace-normal text-balance", column.cellClassName)}
                                                style={{ overflowWrap: "break-word", textWrap: "balance" }}
                                            >
                                                {column.cell
                                                    ? column.cell(item)
                                                    : column.accessorKey
                                                        ? (item[column.accessorKey] as React.ReactNode)
                                                        : null}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
                {/* Pagination Native */}
                {pagination && (
                    <div className="px-6 py-2 border-t border-gray-100 shrink-0">
                        <AppTablePagination
                            currentPage={pagination.currentPage}
                            totalPages={pagination.totalPages}
                            limit={pagination.limit}
                            onPageChange={pagination.onPageChange}
                            onLimitChange={pagination.onLimitChange}
                            className="py-2"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
