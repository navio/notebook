import { createRootRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { Sidebar } from "../components/Sidebar";
import { Modal } from "../components/Modal";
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

    // Modal State
    const [activeModal, setActiveModal] = useState<"create" | "rename" | "delete" | null>(null);
    const [modalInput, setModalInput] = useState("");
    const [targetFile, setTargetFile] = useState<string | null>(null);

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

    // Modal Handlers
    const openCreateModal = () => {
        setModalInput("");
        setActiveModal("create");
    };

    const openRenameModal = (filename: string) => {
        setTargetFile(filename);
        setModalInput(filename);
        setActiveModal("rename");
    };

    const openDeleteModal = (filename: string) => {
        setTargetFile(filename);
        setActiveModal("delete");
    };

    const closeModal = () => {
        setActiveModal(null);
        setModalInput("");
        setTargetFile(null);
    };

    const handleCreateSubmit = async () => {
        if (!currentDir || !modalInput) return;
        const finalName = modalInput.endsWith(".md") ? modalInput : `${modalInput}.md`;
        try {
            await createFile(currentDir, finalName);
            await loadFiles(currentDir);
            handleSelectFile(finalName);
            closeModal();
        } catch (err) {
            console.error("Failed to create file:", err);
            alert(`Failed to create file: ${err}`);
        }
    };

    const handleRenameSubmit = async () => {
        if (!currentDir || !targetFile || !modalInput) return;
        const finalName = modalInput.endsWith(".md") ? modalInput : `${modalInput}.md`;
        try {
            const oldPath = await join(currentDir, targetFile);
            await renameFile(oldPath, finalName);
            await loadFiles(currentDir);
            if (selectedFile === targetFile) {
                handleSelectFile(finalName);
            }
            closeModal();
        } catch (err) {
            console.error("Failed to rename file:", err);
            alert(`Failed to rename file: ${err}`);
        }
    };

    const handleDeleteSubmit = async () => {
        if (!currentDir || !targetFile) return;
        try {
            const path = await join(currentDir, targetFile);
            await deleteFile(path);
            await loadFiles(currentDir);
            if (selectedFile === targetFile) {
                setSelectedFile(null);
                navigate({ to: "/" });
            }
            closeModal();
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
                    onCreate={openCreateModal}
                    onOpenFolder={handleOpenFolder}
                    onRename={openRenameModal}
                    onDelete={openDeleteModal}
                    currentDir={currentDir}
                />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Outlet />
                </div>
            </div>

            {/* Create Modal */}
            <Modal
                isOpen={activeModal === "create"}
                onClose={closeModal}
                title="Create New Note"
                footer={
                    <>
                        <button onClick={closeModal} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                        <button onClick={handleCreateSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Create</button>
                    </>
                }
            >
                <input
                    type="text"
                    value={modalInput}
                    onChange={(e) => setModalInput(e.target.value)}
                    placeholder="Note name (e.g. My Note)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && handleCreateSubmit()}
                />
            </Modal>

            {/* Rename Modal */}
            <Modal
                isOpen={activeModal === "rename"}
                onClose={closeModal}
                title="Rename Note"
                footer={
                    <>
                        <button onClick={closeModal} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                        <button onClick={handleRenameSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Rename</button>
                    </>
                }
            >
                <input
                    type="text"
                    value={modalInput}
                    onChange={(e) => setModalInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && handleRenameSubmit()}
                />
            </Modal>

            {/* Delete Modal */}
            <Modal
                isOpen={activeModal === "delete"}
                onClose={closeModal}
                title="Delete Note"
                footer={
                    <>
                        <button onClick={closeModal} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                        <button onClick={handleDeleteSubmit} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Delete</button>
                    </>
                }
            >
                <p className="text-gray-600">
                    Are you sure you want to delete <strong>{targetFile}</strong>? This action cannot be undone.
                </p>
            </Modal>
        </AppContext.Provider>
    );
}
