# 🤖 Let AI Build Your AGY Dock Plugin from This Template

[简体中文](./AI_PROMPT.md) · **English**

Copy and send the prompt below to Antigravity (or any AI coding assistant), replacing the final line with your plugin idea:

---

```text
Please build a compliant plugin based on the current repository (AGY Dock Standard Plugin Template), strictly following these rules:

1. Read and follow the AGY Dock Integration Specification (https://github.com/haoan33/AGY-Dock/blob/main/PLUGIN_INTEGRATION.md):
   - Update `id` in `agy-plugin.json` to `<my-github-username-lowercase>.<plugin-slug>` and synchronize `launchArgs`, `attachArgs`, `stopArgs`, `processMatch`, and `homepage`.
   - Keep it pure Node.js (no `.exe`, `.dll`, `.bat`, `.cmd` binaries; prefer zero external npm dependencies and built-in Node.js APIs).
   - Never include auto-start registry keys, shortcut patchers, built-in auto-updaters, self-uninstallers, `~/.gemini/config/config.json` reads/writes, or direct `taskkill`/`Stop-Process` calls.
   - Preserve the singleton PID lock, `--daemon`, `--stop`, `DevToolsActivePort` discovery, `/health` endpoint, and `settings.json` handling in `index.mjs`.
   - If a settings UI is needed, edit `settings.html` using `window.AGYPluginSettings` and CSS theme variables without loading external CDN scripts or fonts.

2. After editing, run `node scripts/package.mjs` to verify it cleanly produces `<id>-v<version>.zip`.

Core feature I want this plugin to implement:
[Describe your idea here, e.g.: Add a keyboard shortcut cheat-sheet button inside Antigravity with customizable accent colors in settings.html]
```
