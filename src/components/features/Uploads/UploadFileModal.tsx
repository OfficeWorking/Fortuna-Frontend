import { useState, useRef } from "react";
import { Upload, X } from "lucide-react";
// import { Button } from "@/components/ui/button";
import { useUploadDocument } from "@/hooks/mutations/documentMutations";
import { useAuthStore } from "@/stores/auth";
import { closeModal } from "@/stores/modalStore";

interface UploadFileModalProps {
    folderName?: string;
    folders?: string[];
}

export function UploadFileModal({ folderName, folders = [] }: UploadFileModalProps) {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [targetFolder, setTargetFolder] = useState<string>(folderName || "");
    const [isUploading, setIsUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const currentUser = useAuthStore((state) => state.currentUser);

    const uploadMutation = useUploadDocument();

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setSelectedFiles(Array.from(e.target.files));
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files) {
            setSelectedFiles(Array.from(e.dataTransfer.files));
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (!currentUser || selectedFiles.length === 0) return;

        setIsUploading(true);

        try {
            console.log("currentUser----", currentUser);
            // Upload files sequentially
            for (const file of selectedFiles) {
                await uploadMutation.mutateAsync({
                    file,
                    userId: currentUser.userId,
                    userName: currentUser.fullName,
                    folderName: targetFolder || undefined,
                    uploadAction: "UPLOADS",
                });
            }

            closeModal();
        } catch (error) {
            console.error("Upload failed:", error);
        } finally {
            setIsUploading(false);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
        <div className="bg-white p-8 space-y-6">
            <h2 className="text-xl font-bold text-[#1E293B]">Upload Files</h2>

            {/* Folder Selection (only if not in a folder view) */}
            {!folderName && folders.length > 0 && (
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Upload to:</label>
                    <select
                        className="w-full h-12 px-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#73C14F]"
                        value={targetFolder}
                        onChange={(e) => setTargetFolder(e.target.value)}
                    >
                        <option value="">Root (No folder)</option>
                        {folders.map((folder) => (
                            <option key={folder} value={folder}>{folder}</option>
                        ))}
                    </select>
                </div>
            )}

            {/* Drag & Drop Zone */}
            <div
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${isDragging
                    ? 'border-[#73C14F] bg-green-50'
                    : 'border-gray-200 hover:border-[#73C14F] hover:bg-gray-50'
                    }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
            >
                <Upload size={48} className="mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 font-medium mb-2">
                    Drag and drop files here or click to browse
                </p>
                <p className="text-sm text-gray-400">
                    Supported: Images, PDFs, Documents
                </p>
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileSelect}
                    onClick={(e) => e.stopPropagation()}
                />
            </div>

            {/* Selected Files List */}
            {selectedFiles.length > 0 && (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                    <p className="text-sm font-medium text-gray-700">
                        Selected Files ({selectedFiles.length})
                    </p>
                    {selectedFiles.map((file, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                    {file.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {formatFileSize(file.size)}
                                </p>
                            </div>
                            <button
                                onClick={() => removeFile(index)}
                                className="ml-3 text-gray-400 hover:text-red-500 transition-colors"
                                disabled={isUploading}
                            >
                                <X size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-6 pt-2">
                <button
                    onClick={closeModal}
                    className="text-[#2B87C2] font-bold hover:underline transition-all"
                    disabled={isUploading}
                >
                    Cancel
                </button>
                <button
                    onClick={handleUpload}
                    className="text-[#2B87C2] font-bold hover:underline transition-all disabled:opacity-50"
                    disabled={isUploading || selectedFiles.length === 0}
                >
                    {isUploading ? 'Uploading...' : 'Upload'}
                </button>
            </div>
        </div>
    );
}
