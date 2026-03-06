# Local File MCP Server

This is an MCP (Model Context Protocol) server built in TypeScript that allows an AI client to read local files and list directory contents.

## Tools Provided

1. `read_local_file`
   - *Description*: Read the contents of a local file on the filesystem.
   - *Arguments*: `filePath` (absolute path, e.g., `C:\Users\rs200\...`)

2. `list_directory`
   - *Description*: List the contents of a directory.
   - *Arguments*: `dirPath` (absolute path to directory)

3. `get_folder_insight`
   - *Description*: Get comprehensive insights into a folder, analyzing its structure recursively (up to 4 levels deep). Highly useful for understanding the layout of a project.
   - *Arguments*: `dirPath` (absolute path to directory)

4. `search_files`
   - *Description*: Search for a regex pattern within files in a directory recursively. Automatically ignores heavy folders and files larger than 1MB.
   - *Arguments*: `dirPath` (absolute path to directory), `pattern` (Regex string)

5. `write_file`
   - *Description*: Write or overwrite a local file with the provided content.
   - *Arguments*: `filePath` (absolute path), `content` (Complete string content)

## Development

- **Build**: `npm run build`
- **Run**: `npm start`
- **Watch mode**: `npm run dev`

## Security & Sandboxing (V2 Update)

For security reasons, **this server now requires you to specify a list of allowed directories** when starting it. The AI will be completely denied access to reading or writing any files outside of these explicitly allowed directories.

## Connecting to an MCP Client (e.g. Claude Desktop)

To use this server with Claude Desktop, add the server configuration to your `claude_desktop_config.json`. 

**Crucial Step:** You MUST pass the directories you want the AI to access as arguments.

Example configuration:

```json
{
  "mcpServers": {
    "local-files": {
      "command": "node",
      "args": [
        "C:\\Users\\rs200\\OneDrive\\Desktop\\workspace\\MCP\\local-file-mcp\\build\\index.js",
        "C:\\Users\\rs200\\OneDrive\\Desktop\\workspace",
        "C:\\Users\\rs200\\Documents\\MyProjects"
      ]
    }
  }
}
```

*Note: In the `args` array, the first element is the path to the server `index.js`, and all subsequent elements are the explicit absolute paths to directories the server is allowed to access.*

Make sure you have run `npm run build` before using the server so that `build/index.js` exists!
