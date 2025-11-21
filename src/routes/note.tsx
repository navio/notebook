import { createRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Editor } from "../components/Editor";
import { readFile, saveFile } from "../lib/api";
import { join } from "@tauri-apps/api/path";
import { rootRoute } from "./root";
import { useAppContext } from "../context/AppContext";

export const noteRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/note/$noteId",
    component: NoteComponent,
});

function NoteComponent() {
    const { noteId } = noteRoute.useParams();
    const { currentDir } = useAppContext();
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (currentDir && noteId) {
            loadFileContent();
        }
    }, [currentDir, noteId]);

    const loadFileContent = async () => {
        if (!currentDir) return;
        setLoading(true);
        try {
            const path = await join(currentDir, noteId);
            const data = await readFile(path);
            setContent(data);
        } catch (err) {
            console.error("Failed to read file:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!currentDir) return;
        try {
            const path = await join(currentDir, noteId);
            await saveFile(path, content);
        } catch (err) {
            console.error("Failed to save file:", err);
        }
    };

    if (!currentDir) {
        return (
            <div className="flex-1 flex items-center justify-center text-gray-500">
                Please open a folder first.
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center text-gray-500">
                Loading...
            </div>
        );
    }

    return (
        <Editor
            content={content}
            filename={noteId}
            onChange={setContent}
            onSave={handleSave}
        />
    );
}
