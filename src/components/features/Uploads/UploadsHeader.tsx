import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Plus, RefreshCcw, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { NewFolderModal } from "./NewFolderModal";
import { UploadFileModal } from "./UploadFileModal";
import { openModal } from "@/stores/modalStore";

interface UploadsHeaderProps {
    currentFolderName: string | null;
    searchQuery: string;
    onSearchChange: (value: string) => void;
    isSyncing: boolean;
    onSync: () => void;
    folders: Array<{ name: string }>;
}

export function UploadsHeader({
    currentFolderName,
    searchQuery,
    onSearchChange,
    isSyncing,
    onSync,
    folders
}: UploadsHeaderProps) {
    return (
        <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-4">
                {currentFolderName ? (
                    <Link
                        to="/uploads"
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-medium"
                    >
                        <ChevronLeft size={20} />
                        Folder
                    </Link>
                ) : (
                    <h2 className="text-xl font-bold text-[#1E293B]">Cloud</h2>
                )}
            </div>

            <div className="flex items-center gap-3">
                {currentFolderName && (
                    <div className="relative min-w-[280px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <Input
                            placeholder="Search files"
                            className="pl-10 h-10 bg-white border-gray-200 rounded-lg placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-[#73C14F]"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>
                )}

                {!currentFolderName && (
                    <>
                        <Button
                            className="h-8 text-xs bg-white border border-gray-100 text-gray-700 hover:bg-gray-50 gap-2 font-bold px-3 rounded-full shadow-sm"
                            onClick={onSync}
                            disabled={isSyncing}
                        >
                            <RefreshCcw size={14} className={`text-gray-400 ${isSyncing ? 'animate-spin' : ''}`} />
                            {isSyncing ? 'Syncing...' : 'Sync Files'}
                        </Button>
                        <Button
                            className="h-8 text-xs bg-white border border-gray-100 text-gray-700 hover:bg-gray-50 gap-2 font-bold px-3 rounded-full shadow-sm"
                            onClick={() => openModal(<NewFolderModal />, "", "", "500px")}
                        >
                            <Plus size={14} className="text-gray-400" />
                            New Folder
                        </Button>
                    </>
                )}


                <Button
                    className="h-8 text-xs bg-linear-to-r from-[#2B87C2] to-[#73C14F] hover:opacity-90 text-white gap-2 font-bold px-3 rounded-full shadow-sm"
                    onClick={() => {
                        if (!currentFolderName) {
                            openModal(<UploadFileModal folders={folders.map(f => f.name)} />, "", "", "600px");
                        } else {
                            openModal(<UploadFileModal folderName={currentFolderName} />, "", "", "600px");
                        }
                    }}
                >
                    <Plus size={14} className="text-white" />
                    Upload File
                </Button>
            </div>
        </div>
    );
}
