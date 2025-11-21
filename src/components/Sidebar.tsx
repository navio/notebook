import { FileText, FolderOpen, Plus, Trash2, Edit2 } from "lucide-react";
import { clsx } from "clsx";

interface SidebarProps {
    files: string[];
    selectedFile: string | null;
    onSelect: (filename: string) => void;
    onCreate: () => void;
    onOpenFolder: () => void;
    onRename: (filename: string) => void;
    onDelete: (filename: string) => void;
    currentDir: string | null;
}

export function Sidebar({
    files,
    selectedFile,
    onSelect,
    onCreate,
    onOpenFolder,
    onRename,
    onDelete,
    currentDir,
}: SidebarProps) {
    return (
        <div className="w-64 h-screen bg-gray-50 border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <h1 className="font-semibold text-gray-800">Notebook</h1>
                <button
                    onClick={onOpenFolder}
                    className="p-2 hover:bg-gray-200 rounded-md transition-colors"
                    title="Open Folder"
                >
                    <FolderOpen size={18} className="text-gray-600" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {!currentDir ? (
                    <div className="text-center p-4 text-gray-500 text-sm">
                        Open a folder to start
                    </div>
                ) : (
                    files.map((file) => (
                        <div
                            key={file}
                            className={clsx(
                                "group flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors cursor-pointer",
                                selectedFile === file
                                    ? "bg-blue-100 text-blue-700"
                                    : "text-gray-700 hover:bg-gray-100"
                            )}
                            onClick={() => onSelect(file)}
                        >
                            <div className="flex items-center gap-2 overflow-hidden">
                                <FileText size={16} className="flex-shrink-0" />
                                <span className="truncate">{file}</span>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRename(file);
                                    }}
                                    className="p-1 hover:bg-gray-200 rounded"
                                    title="Rename"
                                >
                                    <Edit2 size={14} />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(file);
                                    }}
                                    className="p-1 hover:bg-red-100 text-red-500 rounded"
                                    title="Delete"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-4 border-t border-gray-200">
                <button
                    onClick={onCreate}
                    disabled={!currentDir}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Plus size={18} />
                    <span>New Note</span>
                </button>
            </div>
        </div>
    );
}
