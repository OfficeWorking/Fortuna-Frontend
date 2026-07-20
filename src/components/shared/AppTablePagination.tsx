import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
} from "@/components/ui/pagination";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface AppTablePaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange?: (page: number) => void;
    itemCountText?: string;
    showPageNumbers?: boolean;
    limit?: number;
    onLimitChange?: (limit: number) => void;
    className?: string;
}

export function AppTablePagination({
    currentPage,
    totalPages,
    onPageChange,
    itemCountText,
    showPageNumbers = true,
    limit,
    onLimitChange,
    className,
}: AppTablePaginationProps) {
    const handlePageClick = (e: React.MouseEvent, page: number) => {
        e.preventDefault();
        if (page >= 1 && page <= totalPages && page !== currentPage) {
            onPageChange?.(page);
        }
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxPagesToShow = 5;
        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            let start = Math.max(1, currentPage - 2);
            let end = Math.min(totalPages, currentPage + 2);

            if (currentPage <= 3) {
                end = 5;
            } else if (currentPage >= totalPages - 2) {
                start = totalPages - 4;
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }
        return pages;
    };

    const pageNumbers = getPageNumbers();

    // Always include the active limit as an option. The default page size (10) is not
    // one of the preset sizes, and Radix renders an empty trigger when `value` has no
    // matching SelectItem — which left the control looking blank.
    const pageSizeOptions = React.useMemo(() => {
        const sizes = new Set([10, 25, 50, 80, 100]);
        if (limit !== undefined) sizes.add(limit);
        return [...sizes].sort((a, b) => a - b);
    }, [limit]);

    return (
        <div className={cn("flex flex-col md:flex-row md:items-center justify-between py-4", className)}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <p className="text-sm font-medium text-gray-500">
                    {itemCountText || `Page ${currentPage} of ${totalPages}`}
                </p>
                {limit !== undefined && onLimitChange && (
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500">Rows per page:</span>
                        <Select value={limit.toString()} onValueChange={(v) => onLimitChange(Number(v))}>
                            <SelectTrigger className="h-8 w-[70px] bg-white text-xs">
                                <SelectValue placeholder={limit.toString()} />
                            </SelectTrigger>
                            <SelectContent>
                                {pageSizeOptions.map((size) => (
                                    <SelectItem key={size} value={size.toString()}>
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            {showPageNumbers && (
                <div className="flex items-center">
                    <Pagination>
                        <PaginationContent className="gap-2">
                            <PaginationItem>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-gray-400 hover:bg-gray-100"
                                    onClick={(e) => handlePageClick(e, currentPage - 1)}
                                    disabled={currentPage <= 1}
                                >
                                    <ChevronLeft size={16} />
                                </Button>
                            </PaginationItem>

                            {pageNumbers[0] > 1 && (
                                <>
                                    <PaginationItem>
                                        <PaginationLink href="#" onClick={(e) => handlePageClick(e, 1)}>1</PaginationLink>
                                    </PaginationItem>
                                    {pageNumbers[0] > 2 && (
                                        <PaginationItem>
                                            <PaginationEllipsis className="text-gray-400" />
                                        </PaginationItem>
                                    )}
                                </>
                            )}

                            {pageNumbers.map((page) => (
                                <PaginationItem key={page}>
                                    <PaginationLink
                                        href="#"
                                        isActive={currentPage === page}
                                        onClick={(e) => handlePageClick(e, page)}
                                        className={cn(
                                            "h-8 w-8 rounded-lg",
                                            currentPage === page
                                                ? "bg-[#2B3674] text-white hover:bg-[#2B3674]/90 border-transparent shadow-md"
                                                : "border-transparent text-gray-500 hover:bg-gray-100"
                                        )}
                                    >
                                        {page}
                                    </PaginationLink>
                                </PaginationItem>
                            ))}

                            {pageNumbers[pageNumbers.length - 1] < totalPages && (
                                <>
                                    {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                                        <PaginationItem>
                                            <PaginationEllipsis className="text-gray-400" />
                                        </PaginationItem>
                                    )}
                                    <PaginationItem>
                                        <PaginationLink
                                            href="#"
                                            isActive={currentPage === totalPages}
                                            onClick={(e) => handlePageClick(e, totalPages)}
                                            className={cn(
                                                "h-8 w-8 rounded-lg",
                                                currentPage === totalPages
                                                    ? "bg-[#2B3674] text-white hover:bg-[#2B3674]/90 border-transparent shadow-md"
                                                    : "border-transparent text-gray-500 hover:bg-gray-100"
                                            )}
                                        >
                                            {totalPages}
                                        </PaginationLink>
                                    </PaginationItem>
                                </>
                            )}

                            <PaginationItem>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-gray-400 hover:bg-gray-100"
                                    onClick={(e) => handlePageClick(e, currentPage + 1)}
                                    disabled={currentPage >= totalPages}
                                >
                                    <ChevronRight size={16} />
                                </Button>
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            )}

            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    className="h-10 border-gray-200 text-gray-700 rounded-2xl px-6 font-bold hover:bg-gray-50 bg-white"
                    onClick={(e) => handlePageClick(e, currentPage - 1)}
                    disabled={currentPage <= 1}
                >
                    Previous
                </Button>
                <Button
                    variant="outline"
                    className="h-10 border-gray-200 text-gray-700 rounded-2xl px-6 font-bold hover:bg-gray-50 bg-white"
                    onClick={(e) => handlePageClick(e, currentPage + 1)}
                    disabled={currentPage >= totalPages}
                >
                    Next
                </Button>
            </div>
        </div>
    );
}
