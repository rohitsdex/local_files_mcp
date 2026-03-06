import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { BaseTool } from "./BaseTool.js";
import fs from "fs/promises";

export class ReadFileTool extends BaseTool {
    getDefinition(): Tool {
        return {
            name: "read_local_file",
            description: "Read the contents of a local file on the filesystem.",
            inputSchema: {
                type: "object",
                properties: {
                    filePath: { type: "string", description: "Absolute path to the file to read" },
                },
                required: ["filePath"],
            },
        };
    }

    async execute(args: Record<string, unknown> | undefined): Promise<{ content: Array<{ type: string, text: string }>, isError?: boolean }> {
        const filePath = String(args?.filePath);
        if (!filePath || filePath === "undefined") {
            throw new Error("filePath is required");
        }

        try {
            const resolvedPath = await this.validator.validatePath(filePath);
            const content = await fs.readFile(resolvedPath, "utf-8");
            return {
                content: [{ type: "text", text: content }],
            };
        } catch (e: any) {
            return {
                content: [{ type: "text", text: `Error reading file: ${e.message}` }],
                isError: true,
            };
        }
    }
}
