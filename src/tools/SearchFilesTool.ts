import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { BaseTool } from "./BaseTool.js";
import fs from "fs/promises";
import path from "path";

export class SearchFilesTool extends BaseTool {
    getDefinition(): Tool {
        return {
            name: "search_files",
            description: "Search for a regex pattern within files in a directory recursively. Useful for finding references or specific code.",
            inputSchema: {
                type: "object",
                properties: {
                    dirPath: { type: "string", description: "Absolute path to the directory to search in" },
                    pattern: { type: "string", description: "Regex pattern to search for" }
                },
                required: ["dirPath", "pattern"]
            }
        };
    }

    async execute(args: Record<string, unknown> | undefined): Promise<{ content: Array<{ type: string, text: string }>, isError?: boolean }> {
        const dirPath = String(args?.dirPath);
        const pattern = String(args?.pattern);
        if (!dirPath || dirPath === "undefined" || !pattern) {
            throw new Error("dirPath and pattern are required");
        }

        try {
            const resolvedPath = await this.validator.validatePath(dirPath);
            const regex = new RegExp(pattern, "i");
            let results: string[] = [];
            const validator = this.validator;

            let filesScanned = 0;
            const MAX_FILES_SCANNED = 5000;

            async function searchDir(currentPath: string, maxDepth: number = 5) {
                if (maxDepth < 0 || results.length > 100 || filesScanned >= MAX_FILES_SCANNED) return;
                try {
                    const files = await fs.readdir(currentPath, { withFileTypes: true });
                    for (const file of files) {
                        const fullPath = path.join(currentPath, file.name);

                        try {
                            await validator.validatePath(fullPath);
                        } catch (err) {
                            continue;
                        }

                        if (file.name === "node_modules" || file.name === ".git") continue;

                        if (file.isDirectory()) {
                            await searchDir(fullPath, maxDepth - 1);
                        } else {
                            filesScanned++;
                            const stats = await fs.stat(fullPath);
                            if (stats.size > 1024 * 1024) continue;

                            try {
                                const content = await fs.readFile(fullPath, "utf-8");
                                const lines = content.split('\n');
                                for (let i = 0; i < lines.length; i++) {
                                    if (regex.test(lines[i])) {
                                        results.push(`${fullPath}:${i + 1}\n  ${lines[i].trim()}`);
                                        if (results.length > 100) break;
                                    }
                                }
                            } catch (err) { }
                        }
                    }
                } catch (e) { }
            }

            await searchDir(resolvedPath, 5);

            if (results.length === 0) {
                return { content: [{ type: "text", text: `No matches found for '${pattern}' in ${resolvedPath}` }] };
            }

            let responseText = `Found ${results.length}${results.length > 100 ? '+' : ''} matches:\n\n`;
            responseText += results.join("\n\n");

            return { content: [{ type: "text", text: responseText }] };

        } catch (e: any) {
            return {
                content: [{ type: "text", text: `Error searching directory: ${e.message}` }],
                isError: true,
            };
        }
    }
}
