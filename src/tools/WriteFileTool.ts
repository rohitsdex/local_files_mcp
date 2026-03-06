import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { BaseTool } from "./BaseTool.js";
import fs from "fs/promises";

export class WriteFileTool extends BaseTool {
    getDefinition(): Tool {
        return {
            name: "write_file",
            description: "Write or overwrite a local file with the provided content.",
            inputSchema: {
                type: "object",
                properties: {
                    filePath: { type: "string", description: "Absolute path to the file to write to" },
                    content: { type: "string", description: "The complete content to write to the file" }
                },
                required: ["filePath", "content"]
            }
        };
    }

    async execute(args: Record<string, unknown> | undefined): Promise<{ content: Array<{ type: string, text: string }>, isError?: boolean }> {
        const filePath = String(args?.filePath);
        const content = String(args?.content);
        if (!filePath || filePath === "undefined" || args?.content === undefined) {
            throw new Error("filePath and content are required");
        }
        try {
            const resolvedPath = await this.validator.validatePath(filePath);
            await fs.writeFile(resolvedPath, content, "utf-8");
            return {
                content: [{ type: "text", text: `Successfully wrote to ${resolvedPath}` }],
            };
        } catch (e: any) {
            return {
                content: [{ type: "text", text: `Error writing file: ${e.message}` }],
                isError: true,
            };
        }
    }
}
