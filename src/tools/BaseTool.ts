import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { PathValidator } from "../utils/PathValidator.js";

/**
 * Base abstract class for all MCP Tools in the server.
 */
export abstract class BaseTool {
    protected validator: PathValidator;

    constructor(validator: PathValidator) {
        this.validator = validator;
    }

    /**
     * Returns the MCP Tool definition schema and description.
     */
    abstract getDefinition(): Tool;

    /**
     * Executes the tool given the provided arguments.
     * Returns an object conforming to CallToolResult.
     */
    abstract execute(args: Record<string, unknown> | undefined): Promise<{ content: Array<{ type: string, text: string }>, isError?: boolean }>;
}
