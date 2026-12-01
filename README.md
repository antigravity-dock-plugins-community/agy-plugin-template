# 📦 AGY Dock 标准插件开发模板 (`agy-plugin-template`)

**简体中文** · [English](./README.en.md)

这是专为 **Google Antigravity (AGY Dock)** 打造的**开箱即用插件模板**。

使用本模板，你不需要自己写托盘守护、开机自启、更新器或桌面快捷方式补丁——只需写好核心功能，就能一键打包、自动过安全扫描并上架到 **AGY Dock 插件市场**。

---

## 🚀 3 分钟开发并发布你的第一个插件

### 第 1 步：一键复制本模板
点击右上角绿色的 **`Use this template` → `Create a new repository`**，在你的 GitHub 账号下创建新仓库（记得开启 Public 公开）。

### 第 2 步：改 1 份身份证文件（`agy-plugin.json`）
把 `agy-plugin.json` 里的这几项改成你自己的：
- `"id"`：必须写成 **`<你的github用户名小写>.<插件名>`**（比如 `zhangsan.my-cool-plugin`）
- `"name"`、`"author"`、`"description"`、`"homepage"`：填你自己的插件名字、作者名、简介和仓库地址
- `"launchArgs"`、`"attachArgs"`、`"stopArgs"`、`"processMatch"`：把里面的 `your-github-username.my-agy-plugin` 同步换成你的 `id`
- `"healthUrl"`：如果同时装多个插件，建议把端口 `12510` 换一个不冲突的本地端口

### 第 3 步：写核心功能（或者直接让 AI 帮你写！）
- 核心逻辑写在 `index.mjs` 里的 `TODO` 位置；
- 插件设置界面写在 `settings.html`（已内置中英文界面自动切换、深浅主题自动适配和保存按钮）；
- **不会写代码？** 打开本仓库的 [AI_PROMPT.md](./AI_PROMPT.md)（[英文版](./AI_PROMPT.en.md)），复制里面的提示词连同你的想法发给 AI，让 AI 帮你自动改好并运行 `node scripts/package.mjs` 检查！

### 第 4 步：打个版本标签，自动打包发布
当你改完推送到 GitHub 后，打一个与 `agy-plugin.json` 版本号一致的标签（例如 `v1.0.0`）并推送：
```bash
git tag v1.0.0
git push origin v1.0.0
```
仓库自带的机器人（`.github/workflows/release.yml`）会自动帮你打好符合规范的 `<id>-v1.0.0.zip` 安装包并发布到 **Releases**！

### 第 5 步：一键投稿上架到 AGY Dock 市场
1. 打开 [**AGY Dock 第三方市场快捷投稿**](https://github.com/haoan33/AGY-Dock/issues/new?template=submit-third-party-plugin.yml)（或在 AGY Dock 软件里点「快速投稿」）。
2. 填上你的 GitHub 仓库地址和插件名字，提交后机器人会自动安检并上架。
3. 以后你每次发新版本 `v1.0.1`、`v1.1.0`，市场都会每小时自动同步更新，不用再次投稿！

---

## 📂 目录说明

- `agy-plugin.json`：插件身份证与启动/停止参数说明
- `index.mjs`：插件主程序骨架（已内置防双开、读取调试口、`/health` 检查和优雅退出）
- `settings.html`：插件设置页模板（已内置深浅色主题变量、中英文切换和设置保存桥接）
- `scripts/package.mjs`：本地打包检查脚本（运行 `node scripts/package.mjs` 即可在 `dist/` 生成安装包）
- `.github/workflows/release.yml`：推送 `v*` 标签后自动打包发布的 GitHub 机器人

---

## 🔗 相关链接

- **主程序仓库**：[haoan33/AGY-Dock](https://github.com/haoan33/AGY-Dock)
- **完整接入规范**：[PLUGIN_INTEGRATION.md](https://github.com/haoan33/AGY-Dock/blob/main/PLUGIN_INTEGRATION.md)
- **社区发帖讨论区**：[antigravity-dock-plugins-community/community](https://github.com/antigravity-dock-plugins-community/community/discussions)
