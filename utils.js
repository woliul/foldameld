// utils.js

const fs = require('fs/promises');
const path = require('path');

async function tidyFolder(folderPath, rules = []) {
    try {
        const files = await fs.readdir(folderPath);

        // Default rules for fallbacks
        const defaultImageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.svg'];
        const defaultDocumentExtensions = ['.pdf', '.doc', '.docx', '.txt'];

        // Map of target folder names to their full paths, including custom rules
        const targetFolders = {};

        // Create target folders based on custom rules
        for (const rule of rules) {
            if (rule.target) {
                const targetPath = path.join(folderPath, rule.target);
                targetFolders[rule.extension.toLowerCase()] = targetPath;
                await fs.mkdir(targetPath, { recursive: true });
            }
        }

        // Create default folders
        const imageFolder = path.join(folderPath, 'Images');
        const documentFolder = path.join(folderPath, 'Documents');
        const otherFolder = path.join(folderPath, 'Others');
        await Promise.all([
            fs.mkdir(imageFolder, { recursive: true }),
            fs.mkdir(documentFolder, { recursive: true }),
            fs.mkdir(otherFolder, { recursive: true }),
        ]);

        for (const file of files) {
            const oldPath = path.join(folderPath, file);
            const stats = await fs.stat(oldPath);

            // Skip sub-folders created by the app
            const createdFolders = new Set(['Images', 'Documents', 'Others', ...rules.map(r => r.target)]);
            if (stats.isDirectory() && createdFolders.has(file)) {
                continue;
            }

            if (stats.isFile()) {
                const ext = path.extname(file).toLowerCase();
                let newFolder = otherFolder;

                // Apply custom rules first
                if (targetFolders[ext]) {
                    newFolder = targetFolders[ext];
                } else if (defaultImageExtensions.includes(ext)) {
                    newFolder = imageFolder;
                } else if (defaultDocumentExtensions.includes(ext)) {
                    newFolder = documentFolder;
                }

                const newPath = path.join(newFolder, file);
                await fs.rename(oldPath, newPath);
            }
        }
        return 'Folder tidied successfully!';
    } catch (error) {
        console.error('Failed to tidy folder:', error);
        return `Error: ${error.message}`;
    }
}

module.exports = { tidyFolder };