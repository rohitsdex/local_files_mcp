import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { BaseTool } from "./BaseTool.js";
import fs from "fs/promises";
import path from "path";

export class FolderInsightTool extends BaseTool {
    getDefinition(): Tool {
        return {
            name: "get_folder_insight",
            description: "Get a comprehensive insight into a folder, analyzing its structure recursively.",
            inputSchema: {
                type: "object",
                properties: {
                    dirPath: { type: "string", description: "Absolute path to the directory to analyze" },
                },
                required: ["dirPath"],
            },
        };
    }

    async execute(args: Record<string, unknown> | undefined): Promise<{ content: Array<{ type: string, text: string }>, isError?: boolean }> {
        const dirPath = String(args?.dirPath);
        if (!dirPath || dirPath === "undefined") {
            throw new Error("dirPath is required");
        }

        try {
            const resolvedPath = await this.validator.validatePath(dirPath);
            const validator = this.validator;

            let nodesScanned = 0;
            const MAX_NODES_SCANNED = 2000;

            async function buildTree(currentPath: string, indent: string = "", maxDepth: number = 3): Promise<string[]> {
                if (maxDepth < 0 || nodesScanned >= MAX_NODES_SCANNED) return [`${indent}... (max depth or max elements reached)`];

                let entries: string[] = [];
                try {
                    const files = await fs.readdir(currentPath, { withFileTypes: true });
                    files.sort((a, b) => {
                        if (a.isDirectory() && !b.isDirectory()) return -1;
                        if (!a.isDirectory() && b.isDirectory()) return 1;
                        return a.name.localeCompare(b.name);
                    });

                    for (let i = 0; i < files.length; i++) {
                        const file = files[i];
                        nodesScanned++;
                        const fullPath = path.join(currentPath, file.name);

                        try {
                            await validator.validatePath(fullPath);
                        } catch (err) {
                            continue;
                        }

                        const isLast = i === files.length - 1;
                        const marker = isLast ? "└── " : "├── ";

                        if (file.isDirectory()) {
                            if (file.name === "node_modules" || file.name === ".git") {
                                entries.push(`${indent}${marker}${file.name}/ (ignored)`);
                            } else {
                                entries.push(`${indent}${marker}${file.name}/`);
                                const fullPath = path.join(currentPath, file.name);
                                const subEntries = await buildTree(fullPath, indent + (isLast ? "    " : "│   "), maxDepth - 1);
                                entries = entries.concat(subEntries);
                            }
                        } else {
                            entries.push(`${indent}${marker}${file.name}`);
                        }
                    }
                } catch (err: any) {
                    entries.push(`${indent}Error reading: ${err.message}`);
                }
                return entries;
            }

            const treeLines = await buildTree(resolvedPath, "", 4);
            const completeTree = treeLines.join("\n");
            const insight = `## Folder Insight for: ${resolvedPath}\n\n### Directory Structure\n\`\`\`\n${path.basename(resolvedPath)}/\n${completeTree}\n\`\`\`\n\n*(Note: Found .git or node_modules are ignored to prevent excessive output. Depth is limited to 4 levels.)*`;

            return {
                content: [{ type: "text", text: insight }],
            };
        } catch (e: any) {
            return {
                content: [{ type: "text", text: `Error generating folder insight: ${e.message}` }],
                isError: true,
            };
        }
    }
}
