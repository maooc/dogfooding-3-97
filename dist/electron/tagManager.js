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
exports.tagManager = void 0;
exports.loadTags = loadTags;
exports.saveTags = saveTags;
exports.addTag = addTag;
exports.removeTag = removeTag;
exports.getAllTags = getAllTags;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const TAGS_FILE_NAME = '.piccollector.json';
function getTagsFilePath(libraryPath) {
    return path.join(libraryPath, TAGS_FILE_NAME);
}
function createDefaultTagsData() {
    return {
        version: 1,
        tags: {},
        allTags: [],
    };
}
async function loadTags(libraryPath) {
    const tagsFilePath = getTagsFilePath(libraryPath);
    if (!fs.existsSync(tagsFilePath)) {
        return createDefaultTagsData();
    }
    try {
        const content = await fs.promises.readFile(tagsFilePath, 'utf-8');
        return JSON.parse(content);
    }
    catch (error) {
        console.error('Failed to load tags:', error);
        return createDefaultTagsData();
    }
}
async function saveTags(libraryPath, tags) {
    const tagsFilePath = getTagsFilePath(libraryPath);
    const allTagsSet = new Set();
    Object.values(tags).forEach(tagList => {
        tagList.forEach(tag => allTagsSet.add(tag));
    });
    const data = {
        version: 1,
        tags,
        allTags: Array.from(allTagsSet).sort(),
    };
    try {
        await fs.promises.writeFile(tagsFilePath, JSON.stringify(data, null, 2), 'utf-8');
        return true;
    }
    catch (error) {
        console.error('Failed to save tags:', error);
        return false;
    }
}
async function addTag(libraryPath, imagePath, tag) {
    const data = await loadTags(libraryPath);
    if (!data.tags[imagePath]) {
        data.tags[imagePath] = [];
    }
    if (!data.tags[imagePath].includes(tag)) {
        data.tags[imagePath].push(tag);
        data.tags[imagePath].sort();
    }
    if (!data.allTags.includes(tag)) {
        data.allTags.push(tag);
        data.allTags.sort();
    }
    const tagsFilePath = getTagsFilePath(libraryPath);
    try {
        await fs.promises.writeFile(tagsFilePath, JSON.stringify(data, null, 2), 'utf-8');
        return true;
    }
    catch (error) {
        console.error('Failed to add tag:', error);
        return false;
    }
}
async function removeTag(libraryPath, imagePath, tag) {
    const data = await loadTags(libraryPath);
    if (data.tags[imagePath]) {
        const index = data.tags[imagePath].indexOf(tag);
        if (index > -1) {
            data.tags[imagePath].splice(index, 1);
        }
        if (data.tags[imagePath].length === 0) {
            delete data.tags[imagePath];
        }
    }
    let tagStillInUse = false;
    for (const tagList of Object.values(data.tags)) {
        if (tagList.includes(tag)) {
            tagStillInUse = true;
            break;
        }
    }
    if (!tagStillInUse) {
        const index = data.allTags.indexOf(tag);
        if (index > -1) {
            data.allTags.splice(index, 1);
        }
    }
    const tagsFilePath = getTagsFilePath(libraryPath);
    try {
        await fs.promises.writeFile(tagsFilePath, JSON.stringify(data, null, 2), 'utf-8');
        return true;
    }
    catch (error) {
        console.error('Failed to remove tag:', error);
        return false;
    }
}
async function getAllTags(libraryPath) {
    const data = await loadTags(libraryPath);
    return data.allTags;
}
exports.tagManager = {
    loadTags,
    saveTags,
    addTag,
    removeTag,
    getAllTags,
};
