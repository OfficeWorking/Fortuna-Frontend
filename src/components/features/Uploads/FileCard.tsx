import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { extractFileNameFromUrl } from "@/utils/documentUtils";
import {
    MoreVertical,
    Download,
    Trash2,
    FileText,
    FileSpreadsheet,
    FileImage,
    File as FileIcon
} from "lucide-react";

interface FileCardProps {
    file: any;
    onDelete: (e: React.MouseEvent) => void;
    onDownload: () => void;
}

export function FileCard({ file, onDelete, onDownload }: FileCardProps) {
    const fileName = extractFileNameFromUrl(file.documentUrl);
    const extension = fileName.split('.').pop()?.toLowerCase();



    const renderIcon = () => {
        switch (extension) {
            case 'pdf':
                return <FileText size={64} className="text-red-500" />;
            case 'xlsx':
            case 'xls':
            case 'csv':
                return <FileSpreadsheet size={64} className="text-emerald-600" />;
            case 'doc':
            case 'docx':
                return <FileText size={64} className="text-blue-500" />;
            case 'jpg':
            case 'jpeg':
            case 'png':
            case 'gif':
            case 'webp':
            case 'svg':
                return <FileImage size={64} className="text-red-500" />;
            default:
                return <FileIcon size={64} className="text-gray-400" />;
        }
    };

    return (
        <div className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden">
            {/* File Thumbnail Placeholder */}
            <div className="aspect-[4/3] bg-gray-50/50 flex items-center justify-center p-8 relative overflow-hidden">
                <div className="w-full h-full flex items-center justify-center">
                    {renderIcon()}
                </div>

                {/* Type badge */}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-xs font-bold text-gray-500 uppercase shadow-sm border border-gray-100 z-10">
                    {extension}
                </div>
            </div>

            {/* File Info */}
            <div className="p-4 flex items-center justify-between border-t border-gray-50">
                <div className="min-w-0">
                    <span className="text-sm font-medium text-gray-700 truncate block" title={file.documentName}>
                        {file.documentName}
                    </span>
                    <span className="text-xs text-gray-400">{file.uploadedByName}</span>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 shrink-0">
                            <MoreVertical size={16} />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl p-2">
                        <DropdownMenuItem className="gap-3 rounded-lg py-2 cursor-pointer" onClick={onDownload}>
                            <Download size={16} /> Download
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-3 rounded-lg py-2 cursor-pointer text-red-500 focus:text-red-500" onClick={onDelete}>
                            <Trash2 size={16} /> Remove
                        </DropdownMenuItem>
                        {/* <DropdownMenuItem className="gap-3 rounded-lg py-2 cursor-pointer" disabled>
                            <RefreshCcw size={16} /> Sync with onedrive
                        </DropdownMenuItem> */}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
