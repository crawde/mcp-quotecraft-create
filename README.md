# quotecraft-create-mcp

MCP server for **QuoteCraft** — AI-powered quote art generation for social media creators, content marketers, and designers.

Generate beautiful styled quote images directly from your AI tools using the Model Context Protocol.

## Tools

### `generate_quote_art`
Generate an AI quote with styled artwork from a theme. Choose from motivational, love, success, wisdom, humor, and philosophical categories. Customize style, palette, font, and aspect ratio.

### `quote_style_catalog`
Browse all available art styles, color palettes, fonts, and aspect ratios with visual descriptions and usage recommendations for different platforms (Instagram, Twitter, Pinterest, print).

### `batch_quote_plan`
Plan a batch of themed quotes for content calendars. Returns a structured list of quote themes and style combinations optimized for a specific platform and posting schedule.

## Installation

```bash
npx quotecraft-create-mcp
```

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "quotecraft-create": {
      "command": "npx",
      "args": ["-y", "quotecraft-create-mcp"]
    }
  }
}
```

## License

MIT
