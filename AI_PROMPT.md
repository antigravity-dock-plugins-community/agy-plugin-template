# 🤖 让 AI 帮你照着模板写 AGY Dock 插件（复制即用）

**简体中文** · [English](./AI_PROMPT.en.md)

把下面这段提示词直接发给 Antigravity（或任何 AI 编程助手），替换掉最后一句话里你想做的功能即可：

---

```text
请帮我基于当前仓库（AGY Dock 插件标准模板）开发一个合规插件，并严格遵守以下要求：

1. 阅读并严格遵守 AGY Dock 规范（https://github.com/haoan33/AGY-Dock/blob/main/PLUGIN_INTEGRATION.md）：
   - 插件 ID 必须修改为 `<我的github用户名小写>.<插件英文短名>`（同步更新 agy-plugin.json 里的 id、launchArgs、attachArgs、stopArgs、processMatch、homepage）。
   - 保持纯 Node.js（不引入 .exe/.dll/.bat/.cmd，尽量零第三方依赖，直接复用 Node 内置能力）。
   - 严禁在插件里写开机自启、修改桌面快捷方式、内置自动更新、内置卸载删除、读写 ~/.gemini/config/config.json、或直接 taskkill/Stop-Process 强杀进程。
   - 保留 index.mjs 里的单实例锁、`--daemon`、`--stop`、`DevToolsActivePort` 端口读取、`/health` 健康接口和 `settings.json` 读取逻辑。
   - 如果需要设置界面，直接修改 `settings.html`，使用 `window.AGYPluginSettings` 与 CSS 变量保持深浅主题一致，不加载外部 CDN。

2. 修改完成后，请帮我执行 `node scripts/package.mjs` 验证能够成功打出 `<id>-v<version>.zip` 安装包。

我想要实现的插件核心功能是：
【在这里写下你的想法，例如：在对话窗口右侧添加一个快捷键备忘小面板，并支持在设置页自定义颜色】
```
