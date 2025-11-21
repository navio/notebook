import { createRootRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { Sidebar } from "../components/Sidebar";
import { listFiles, createFile, renameFile, deleteFile } from "../lib/api";
import { AppContext } from "../context/AppContext";
import { join, documentDir } from "@tauri-apps/api/path";

export const rootRoute = createRootRoute({
    component: RootComponent,
});

function RootComponent() {
    const [currentDir, setCurrentDir] = useState<string | null>(null);
    const [files, setFiles] = useState<string[]>([]);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const init = async () => {
            try {
                const docDir = await documentDir();
                console.log("Setting default dir to:", docDir);
                setCurrentDir(docDir);
                loadFiles(docDir);
            } catch (err) {
                console.error("Failed to get document dir:", err);
            }
        };
        init();
    }, []);

    const handleOpenFolder = async () => {
        try {
            const selected = await open({
                directory: true,
                multiple: false,
            });
            if (selected && typeof selected === "string") {
                console.log("Folder selected:", selected);
                setCurrentDir(selected);
                loadFiles(selected);
                navigate({ to: "/" });
            }
        } catch (err) {
            console.error("Failed to open folder:", err);
        }
    };

    const loadFiles = async (dir: string) => {
        try {
            const fileList = await listFiles(dir);
            setFiles(fileList);
        } catch (err) {
            console.error("Failed to list files:", err);
        }
    };

    const handleSelectFile = (file: string) => {
        setSelectedFile(file);
        navigate({ to: "/note/$noteId", params: { noteId: file } });
    };

    const handleCreateNote = async () => {
        console.log("handleCreateNote called");
        if (!currentDir) {
            console.warn("No currentDir");
            return;
        }

        const filename = window.prompt("Enter note name:", "Untitled.md");
        console.log("Prompt result:", filename);
        if (!filename) return;

        // Ensure .md extension
        const finalName = filename.endsWith(".md") ? filename : `${filename}.md`;

        try {
            await createFile(currentDir, finalName);
            await loadFiles(currentDir);
            handleSelectFile(finalName);
        } catch (err) {
            console.error("Failed to create file:", err);
            alert(`Failed to create file: ${err}`);
        }
    };

    const handleRenameNote = async (filename: string) => {
        console.log("handleRenameNote called for:", filename);
        if (!currentDir) return;
        const newName = window.prompt("Enter new name:", filename);
        console.log("Rename prompt result:", newName);
        if (!newName || newName === filename) return;

        const finalName = newName.endsWith(".md") ? newName : `${newName}.md`;

        try {
            const oldPath = await join(currentDir, filename);
            await renameFile(oldPath, finalName);
            await loadFiles(currentDir);
            if (selectedFile === filename) {
                handleSelectFile(finalName);
            }
        } catch (err) {
            console.error("Failed to rename file:", err);
            alert(`Failed to rename file: ${err}`);
        }
    };

    const handleDeleteNote = async (filename: string) => {
        console.log("handleDeleteNote called for:", filename);
        if (!currentDir) return;
        if (!window.confirm(`Are you sure you want to delete ${filename}?`)) return;

        try {
            const path = await join(currentDir, filename);
            await deleteFile(path);
            await loadFiles(currentDir);
            if (selectedFile === filename) {
                setSelectedFile(null);
                navigate({ to: "/" });
            }
        } catch (err) {
            console.error("Failed to delete file:", err);
            alert(`Failed to delete file: ${err}`);
        }
    };

    return (
        <AppContext.Provider value={{ currentDir, loadFiles }}>
            <div className="flex h-screen bg-white">
                <Sidebar
                    files={files}
                    selectedFile={selectedFile}
                    onSelect={handleSelectFile}
                    onCreate={handleCreateNote}
                    onOpenFolder={handleOpenFolder}
                    onRename={handleRenameNote}
                    onDelete={handleDeleteNote}
                    currentDir={currentDir}
                />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Outlet />
                </div>
            </div>
        </AppContext.Provider>
    );
}
