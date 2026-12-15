# Map tools

Git ignores both folders below. Install the ones you need, from the repo root.

## tiled-mcp-pro

The [TiledMCP Pro](https://github.com/sitapix/tiled-mcp-pro) MCP server. It lets
agents read, render and edit the maps in `acdc-map-studio/`. You need pnpm.

```bash
git clone https://github.com/sitapix/tiled-mcp-pro.git utils/tiled-mcp-pro
cd utils/tiled-mcp-pro
git checkout 601d785
git apply ../tiled-mcp-pro-windows.patch
pnpm install --frozen-lockfile
pnpm build
```

The patch lets the server save files on Windows.

Claude Code reads `.mcp.json` when you open the repo root. For Codex, copy
`.codex/config.example.toml` to `.codex/config.toml` and set the paths.

## tiled (optional)

A copy of [Tiled 1.12.2](https://github.com/mapeditor/tiled/releases/tag/v1.12.2) for
Linux without a display. `scripts/tiled` and `scripts/tmxrasterizer` run it. Agents
need it only for `tiled_render_map` and `tiled_preview_export`.

Extract the AppImage in `utils/tiled/` with `--appimage-extract`, and put Xvfb and
its libraries in `utils/tiled/runtime/`.
