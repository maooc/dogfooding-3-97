"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileScanner = void 0;
exports.scanFolder = scanFolder;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
async function walkDirectory(dir) {
    const files = [];
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === '.piccollector-cache')
                continue;
            const subFiles = await walkDirectory(fullPath);
            files.push(...subFiles);
        }
        else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase();
            if (SUPPORTED_EXTENSIONS.includes(ext)) {
                files.push(fullPath);
            }
        }
    }
    return files;
}
async function scanFolder(folderPath) {
    const filePaths = await walkDirectory(folderPath);
    const imageInfos = [];
    for (const filePath of filePaths) {
        try {
            const stats = await fs.promises.stat(filePath);
            imageInfos.push({
                path: filePath,
                name: path.basename(filePath),
                size: stats.size,
                modifiedTime: stats.mtimeMs,
            });
        }
        catch (error) {
            console.error(`Failed to get stats for ${filePath}:`, error);
        }
    }
    return imageInfos.sort((a, b) => a.name.localeCompare(b.name));
}
exports.fileScanner = {
    scanFolder,
};
