import React from 'react';
declare global {
    interface Window {
        electronAPI: {
            selectFolder: () => Promise<string | null>;
            getCurrentFolder: () => Promise<string | null>;
            scanLibrary: (folderPath: string) => Promise<{
                version: string;
                images: Array<{
                    id: string;
                    path: string;
                    filename: string;
                    extension: string;
                    size: number;
                    modifiedTime: number;
                    thumbnailPath: string;
                    width: number;
                    height: number;
                }>;
                tags: Record<string, string[]>;
                scanTime: number;
            }>;
            onScanProgress: (callback: (progress: {
                current: number;
                total: number;
                currentFile: string;
            }) => void) => () => void;
            loadLibrary: (folderPath: string) => Promise<{
                version: string;
                images: Array<{
                    id: string;
                    path: string;
                    filename: string;
                    extension: string;
                    size: number;
                    modifiedTime: number;
                    thumbnailPath: string;
                    width: number;
                    height: number;
                }>;
                tags: Record<string, string[]>;
                scanTime: number;
            } | null>;
            generateThumbnail: (imagePath: string, size: 'small' | 'medium' | 'large') => Promise<string>;
            getThumbnailPath: (imagePath: string, size: 'small' | 'medium' | 'large') => string;
            saveTags: (folderPath: string, imageId: string, tags: string[]) => Promise<void>;
            removeTag: (folderPath: string, imageId: string, tag: string) => Promise<void>;
            openImage: (imagePath: string) => Promise<void>;
            revealInFinder: (imagePath: string) => Promise<void>;
        };
    }
}
declare const App: React.FC;
export default App;
//# sourceMappingURL=App.d.ts.map