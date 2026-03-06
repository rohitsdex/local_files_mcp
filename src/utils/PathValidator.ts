import fs from "fs/promises";
import path from "path";
import os from "os";

export class PathValidator {
    private allowedDirectories: string[];

    constructor(allowedDirectories: string[]) {
        // Use path.resolve to get absolute paths for the whitelist
        this.allowedDirectories = allowedDirectories.map(dir => {
            const resolved = path.resolve(dir);
            return resolved.endsWith(path.sep) ? resolved : resolved + path.sep;
        });
    }

    public async validatePath(requestedPath: string): Promise<string> {
        // 1. Resolve the full path
        const resolvedPath = requestedPath.startsWith('~')
            ? path.join(os.homedir(), requestedPath.slice(1))
            : path.resolve(requestedPath);

        // 2. Block .env files specifically
        // path.basename extracts the actual filename (e.g., /home/user/.env -> .env)
        const fileName = path.basename(resolvedPath);
        if (fileName === '.env' || fileName.startsWith('.env.')) {
            throw new Error(`Security violation: Access to environment files is strictly prohibited.`);
        }

        // 3. Check if it's within allowed directories
        const checkPath = resolvedPath.endsWith(path.sep) ? resolvedPath : resolvedPath + path.sep;
        const isAllowed = this.allowedDirectories.some(dir => checkPath.startsWith(dir));

        if (!isAllowed) {
            throw new Error(`Access denied: Path is outside allowed directories.`);
        }

        return resolvedPath;
    }
}