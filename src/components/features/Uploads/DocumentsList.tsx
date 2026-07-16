import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/utils/documentUtils";
import { FileText } from "lucide-react";
import { AppTable } from "@/components/shared/AppTable";
import { getDocumentListColumns, type DocumentRow } from "@/constants/documentConstants";

interface DocumentsListProps {
    currentFolderName: string | null;
    folders: Array<{ name: string; documentCount: number }>;
    files: any[];
    onFolderClick: (name: string) => void;
    onDeleteFolder: (folderName: string, e: React.MouseEvent) => void;
    onDeleteFile: (id: string, fileName: string, e: React.MouseEvent) => void;
    onDownloadFile: (key: string) => void;
}



export function DocumentsList({
    currentFolderName,
    folders,
    files,
    onFolderClick,
    onDeleteFolder,
    onDeleteFile,
    onDownloadFile,
}: DocumentsListProps) {



    if (files.length === 0 && (!currentFolderName && folders.length === 0)) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <FileText size={64} className="mb-4 opacity-20" />
                <p className="text-lg">No documents found</p>
            </div>
        );
    }

    const tableData: DocumentRow[] = [
        ...(!currentFolderName ? folders.map(f => ({
            id: `folder-${f.name}`,
            isFolder: true,
            name: f.name,
            owner: "-",
            size: `${f.documentCount} items`,
            rawItem: f
        })) : []),
        ...files.map(f => ({
            id: f.id,
            isFolder: false,
            name: f.documentName,
            owner: f.uploadedByName || "-",
            size: formatFileSize(f.documentSize),
            rawItem: f
        }))
    ];

    const columns = getDocumentListColumns(
        onFolderClick,
        onDeleteFolder,
        onDeleteFile,
        onDownloadFile
    );

    return (
        <div className="px-2">
            {currentFolderName && (
                <div className="flex items-center gap-2 mb-6">
                    <Button variant="ghost" onClick={() => onFolderClick("")} className="p-0 h-auto hover:bg-transparent text-gray-500 hover:text-gray-900">
                        Uploads
                    </Button>
                    <span className="text-gray-400">/</span>
                    <h3 className="text-lg font-bold text-[#1E293B]">{currentFolderName}</h3>
                </div>
            )}

            <div className="flex flex-col flex-1 min-h-0 w-full">
                <AppTable 
                    data={tableData} 
                    columns={columns} 
                    emptyMessage={currentFolderName ? "No documents in this folder" : "No documents found"}
                    onRowClick={(item) => {
                        if (item.isFolder) {
                            onFolderClick(item.name);
                        }
                    }}
                />
            </div>
        </div>
    );
}
