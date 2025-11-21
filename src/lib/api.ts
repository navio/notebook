import { invoke } from "@tauri-apps/api/core";

export async function listFiles(dir: string): Promise<string[]> {
    return await invoke("list_files", { dir });
}

export async function readFile(path: string): Promise<string> {
    return await invoke("read_file", { path });
}

export async function saveFile(path: string, content: string): Promise<void> {
    return await invoke("save_file", { path, content });
}

export async function createFile(path: string, filename: string): Promise<void> {
    return await invoke("create_file", { path, filename });
}

export async function renameFile(path: string, newName: string): Promise<void> {
    return await invoke("rename_file", { path, newName });
}

export async function deleteFile(path: string): Promise<void> {
    return await invoke("delete_file", { path });
}
