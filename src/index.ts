#!/usr/bin/env node
import { LocalFileMCPServer } from "./server.js";

function main() {
    const allowedDirectories = process.argv.slice(2);

    if (allowedDirectories.length === 0) {
        console.error("Error: No allowed directories specified.");
        console.error("Usage: node build/index.js <dir1> <dir2> ...");
        process.exit(1);
    }

    const server = new LocalFileMCPServer(allowedDirectories);

    server.start().catch((error) => {
        console.error("Server error:", error);
        process.exit(1);
    });
}

main();
