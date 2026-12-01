# 📦 AGY Dock Standard Plugin Starter Template (`agy-plugin-template`)

[简体中文](./README.md) · **English**

An out-of-the-box starter template for building **Google Antigravity (AGY Dock)** external plugins.

With this template, you don't need to build tray watchers, auto-start registry keys, self-updaters, or desktop shortcut patchers—just focus on your plugin's core feature, and AGY Dock handles the rest.

---

## 🚀 Build & Publish Your First Plugin in 3 Minutes

### Step 1: Clone This Template
Click **`Use this template` → `Create a new repository`** in the top-right corner to create a **Public** repository under your GitHub account.

### Step 2: Update `agy-plugin.json`
Customize the manifest fields for your plugin:
- `"id"`: Must follow **`<your-github-username-lowercase>.<plugin-slug>`** (e.g., `zhangsan.my-cool-plugin`)
- `"name"`, `"author"`, `"description"`, `"homepage"`: Your display name, author attribution, short summary, and GitHub repo URL
- `"launchArgs"`, `"attachArgs"`, `"stopArgs"`, `"processMatch"`: Replace `your-github-username.my-agy-plugin` with your actual `id`
- `"healthUrl"`: Pick an unused loopback port (default `12510`) if running alongside other plugins

### Step 3: Implement Your Core Logic (or Let AI Write It!)
- Add your CDP or background logic inside `index.mjs` at the `TODO` marker.
- Customize `settings.html` if your plugin needs user preferences (already wired with dark/light theme variables, bilingual UI, and `window.AGYPluginSettings` persistence).
- **Want AI to write it for you?** Open [`AI_PROMPT.en.md`](./AI_PROMPT.en.md), copy the prompt with your idea into Antigravity or your preferred AI coding tool, and let it implement and verify the package with `node scripts/package.mjs`.

### Step 4: Tag & Auto-Release
Commit and push your changes to GitHub, then push a tag matching the version in `agy-plugin.json` (e.g. `v1.0.0`):
```bash
git tag v1.0.0
git push origin v1.0.0
```
The included GitHub Actions workflow (`.github/workflows/release.yml`) automatically builds `<id>-v1.0.0.zip` + `SHA256SUMS.txt` and publishes a GitHub Release.

### Step 5: Submit to the AGY Dock Marketplace
1. Open [**AGY Dock Third-Party Quick Submit**](https://github.com/haoan33/AGY-Dock/issues/new?template=submit-third-party-plugin.yml) (or click **Quick Submit** inside AGY Dock).
2. Enter your GitHub repository URL and plugin name. Automation runs a static security scan and publishes it within minutes.
3. Future stable releases (`v1.0.1`, `v1.1.0`, ...) are synced automatically every hour—no resubmission needed!

---

## 📂 Repository Structure

- `agy-plugin.json`: Plugin manifest (`schemaVersion: 1`) and launch/stop configuration
- `index.mjs`: Clean daemon entrypoint (singleton PID guard, `DevToolsActivePort` discovery, `--stop` handler, `/health` endpoint, `settings.json` support)
- `settings.html`: Self-contained settings UI template (theme-aware CSS variables, EN/ZH auto-localization, and `window.AGYPluginSettings` bridge)
- `scripts/package.mjs`: Cross-platform zero-dependency ZIP packager (`node scripts/package.mjs`)
- `.github/workflows/release.yml`: Automated Release workflow triggered by `v*` tags

---

## 🔗 Links

- **AGY Dock Core**: [haoan33/AGY-Dock](https://github.com/haoan33/AGY-Dock)
- **Full Integration Spec**: [PLUGIN_INTEGRATION.md](https://github.com/haoan33/AGY-Dock/blob/main/PLUGIN_INTEGRATION.md)
- **Community Forum**: [antigravity-dock-plugins-community/community](https://github.com/antigravity-dock-plugins-community/community/discussions)
