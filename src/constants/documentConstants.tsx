import { Folder, MoreVertical, Trash2, Download, FileText, FileSpreadsheet, FileImage, File as FileIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import type { ColumnDef } from "@/components/shared/AppTable";

export interface DocumentRow {
    id: string;
    isFolder: boolean;
    name: string;
    owner: string;
    size: string;
    rawItem: any;
}

export const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
        case 'pdf': return <FileText size={20} className="text-red-500" />;
        case 'xlsx':
        case 'xls':
        case 'csv': return <FileSpreadsheet size={20} className="text-emerald-600" />;
        case 'doc':
        case 'docx': return <FileText size={20} className="text-blue-500" />;
        case 'jpg':
        case 'jpeg':
        case 'png':
        case 'gif':
        case 'webp': return <FileImage size={20} className="text-purple-500" />;
        default: return <FileIcon size={20} className="text-gray-400" />;
    }
};

// Component: DocumentsList.tsx - Columns mapping
export const getDocumentListColumns = (
    onFolderClick: (name: string) => void,
    onDeleteFolder: (folderName: string, e: React.MouseEvent) => void,
    onDeleteFile: (id: string, fileName: string, e: React.MouseEvent) => void,
    onDownloadFile: (key: string) => void
): ColumnDef<DocumentRow>[] => [
    {
        header: "Name",
        accessorKey: "name",
        gridWidth: "minmax(200px, 2fr)",
        cell: (item) => {
            if (item.isFolder) {
                return (
                    <div className="flex items-center gap-3 pl-2 cursor-pointer" onClick={(e) => { e.stopPropagation(); onFolderClick(item.name); }}>
                        <div className="bg-blue-50 p-2 rounded-lg">
                            <Folder className="text-blue-500" size={20} />
                        </div>
                        <span className="font-medium text-gray-700">{item.name}</span>
                    </div>
                );
            }
            return (
                <div className="flex items-center gap-3 pl-2">
                    <div className="bg-gray-50 p-2 rounded-lg">
                        {getFileIcon(item.name)}
                    </div>
                    <span className="font-medium text-gray-700">{item.name}</span>
                </div>
            );
        }
    },
    {
        header: "Owner",
        accessorKey: "owner",
        gridWidth: "minmax(150px, 1fr)",
        cell: (item) => {
            if (item.isFolder) return <span className="text-gray-400">-</span>;
            return (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-medium text-indigo-600">
                        {item.owner.charAt(0)}
                    </div>
                    <span className="text-gray-600">{item.owner}</span>
                </div>
            );
        }
    },
    {
        header: "Size",
        accessorKey: "size",
        gridWidth: "minmax(120px, 1fr)",
        cellClassName: "text-gray-500 font-mono text-sm",
    },
    {
        header: "",
        gridWidth: "60px",
        cell: (item) => {
            if (item.isFolder) {
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                                <MoreVertical size={16} />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 rounded-xl p-2">
                            <DropdownMenuItem
                                className="gap-3 rounded-lg py-2 cursor-pointer text-red-500 focus:text-red-500"
                                onClick={(e) => onDeleteFolder(item.name, e)}
                            >
                                <Trash2 size={16} /> Delete Folder
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            }
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                            <MoreVertical size={16} />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl p-2">
                        <DropdownMenuItem className="gap-3 rounded-lg py-2 cursor-pointer" onClick={(e) => { e.stopPropagation(); onDownloadFile(item.rawItem.documentUrl); }}>
                            <Download size={16} /> Download
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-3 rounded-lg py-2 cursor-pointer text-red-500 focus:text-red-500" onClick={(e) => onDeleteFile(item.id, item.name, e)}>
                            <Trash2 size={16} /> Remove
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        }
    }
];
