import React, { useEffect, useState } from "react";
import { Save, Eye, Edit3 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface EditorProps {
    content: string;
    filename: string;
    onChange: (content: string) => void;
    onSave: () => void;
}

export function Editor({ content, filename, onChange, onSave }: EditorProps) {
    // Local state to handle input updates smoothly
    const [value, setValue] = useState(content);
    const [isPreview, setIsPreview] = useState(false);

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
            <div className="h-14 border-b border-gray-200 flex items-center justify-between px-6 bg-gray-50/50">
                <h2 className="font-medium text-gray-800 truncate">{filename}</h2>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsPreview(!isPreview)}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors px-3 py-1.5 rounded-md hover:bg-gray-100"
                        title={isPreview ? "Edit" : "Preview"}
                    >
                        {isPreview ? <Edit3 size={18} /> : <Eye size={18} />}
                        <span>{isPreview ? "Edit" : "Preview"}</span>
                    </button>
                    <div className="w-px h-4 bg-gray-300 mx-1" />
                    <button
                        onClick={onSave}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors px-3 py-1.5 rounded-md hover:bg-gray-100"
                    >
                        <Save size={18} />
                        <span>Save</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto">
                {isPreview ? (
                    <div className="max-w-none p-8 prose prose-slate prose-headings:font-semibold prose-a:text-blue-600 hover:prose-a:text-blue-500">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {value}
                        </ReactMarkdown>
                    </div>
                ) : (
                    <textarea
                        value={value}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
                        className="w-full h-full p-8 resize-none outline-none font-mono text-gray-800 text-base leading-relaxed"
                        placeholder="Start writing..."
                        spellCheck={false}
                    />
                )}
            </div>
        </div>
    );
}
