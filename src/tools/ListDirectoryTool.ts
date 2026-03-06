import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { BaseTool } from "./BaseTool.js";
import fs from "fs/promises";

export class ListDirectoryTool extends BaseTool {
    getDefinition(): Tool {
        return {
            name: "list_directory",
            description: "List the contents of a directory on the filesystem.",
            inputSchema: {
                type: "object",
                properties: {
                    dirPath: { type: "string", description: "Absolute path to the directory to list" },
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
            const files = await fs.readdir(resolvedPath, { withFileTypes: true });
            const entries = files.map((f) => {
                return f.isDirectory() ? `[DIR]  ${f.name}` : `[FILE] ${f.name}`;
            });
            return {
                content: [{ type: "text", text: entries.join("\n") }],
            };
        } catch (e: any) {
            return {
                content: [{ type: "text", text: `Error reading directory: ${e.message}` }],
                isError: true,
            };
        }
    }
}
