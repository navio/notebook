import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";

interface EditorProps {
    content: string;
    filename: string;
    onChange: (content: string) => void;
    onSave: () => void;
}

export function Editor({ content, filename, onChange, onSave }: EditorProps) {
    // Local state to handle input updates smoothly
    const [value, setValue] = useState(content);

    useEffect(() => {
        setValue(content);
    }, [content]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newValue = e.target.value;
        setValue(newValue);
        onChange(newValue);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "s") {
            e.preventDefault();
            onSave();
        }
    };

    return (
        <div className="flex-1 h-screen flex flex-col bg-white">
            <div className="h-14 border-b border-gray-200 flex items-center justify-between px-6">
                <h2 className="font-medium text-gray-800 truncate">{filename}</h2>
                <button
                    onClick={onSave}
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                    <Save size={18} />
                    <span>Save</span>
                </button>
            </div>
            <textarea
                value={value}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className="flex-1 w-full p-8 resize-none outline-none font-mono text-gray-800 text-base leading-relaxed"
                placeholder="Start writing..."
                spellCheck={false}
            />
        </div>
    );
}
