import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { PathValidator } from "./utils/PathValidator.js";
import { BaseTool } from "./tools/BaseTool.js";
import { ReadFileTool } from "./tools/ReadFileTool.js";
import { ListDirectoryTool } from "./tools/ListDirectoryTool.js";
import { FolderInsightTool } from "./tools/FolderInsightTool.js";
import { SearchFilesTool } from "./tools/SearchFilesTool.js";
import { WriteFileTool } from "./tools/WriteFileTool.js";

export class LocalFileMCPServer {
    private server: Server;
    private validator: PathValidator;
    private tools: Map<string, BaseTool> = new Map();

    constructor(allowedDirectories: string[]) {
        this.validator = new PathValidator(allowedDirectories);

        this.server = new Server(
            {
                name: "local-file-mcp",
                version: "1.0.0",
            },
            {
                capabilities: {
                    tools: {},
                },
            }
        );

        this.initializeTools();
        this.setupHandlers();
    }

    private initializeTools() {
        // Instantiate all tools, injecting the shared validator
        const toolsContext = [
            new ReadFileTool(this.validator),
            new ListDirectoryTool(this.validator),
            new FolderInsightTool(this.validator),
            new SearchFilesTool(this.validator),
            new WriteFileTool(this.validator)
        ];

        for (const tool of toolsContext) {
            this.tools.set(tool.getDefinition().name, tool);
        }
    }

    private setupHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            const toolDefinitions = Array.from(this.tools.values()).map(t => t.getDefinition());
            return {
                tools: toolDefinitions,
            };
        });

        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;

            const tool = this.tools.get(name);
            if (!tool) {
                throw new Error(`Tool not found: ${name}`);
            }

            return await tool.execute(args);
        });
    }

    public async start() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error("Local File MCP server running on stdio");
    }
}
