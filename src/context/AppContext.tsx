import { createContext, useContext } from "react";

interface AppContextType {
    currentDir: string | null;
    loadFiles: (dir: string) => Promise<void>;
}

export const AppContext = createContext<AppContextType | null>(null);

export function useAppContext() {
    const context = useContext(AppContext);
    if (!context) throw new Error("useAppContext must be used within AppProvider");
    return context;
}
