# DSH // NEON GRID

[![Listed on dsh-plugin.org](https://dsh-plugin.org/badges/listed.svg)](https://dsh-plugin.org/plugins/hunwenpinghao/dsh-theme-cyberpunk)

为 DeepSeek Harness Web GUI 打造的赛博朋克全套皮肤：霓虹 HUD 外壳、扫描线/网格氛围、Orbitron / Rajdhani / Share Tech Mono 字体、指令台式输入框、洋红用户消息与青色助手轨道，以及插件页、设置页、调度器、轨迹回放与弹窗的定制样式。

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

## 能力分类

界面与体验（`interface`）— 主题与配色布局

## 安装

推荐（已发布 NPM 包，可一键安装并在 DSH「插件中心」可见）：

```bash
dsh plugin --profile web add dsh-theme-cyberpunk
```

源码安装（未发布 NPM 时）：

```bash
dsh plugin --profile web add github:hunwenpinghao/dsh-theme-cyberpunk
```

安装后重启 DSH Web 进程即可生效（会话历史保留）。

## 工作原理

一个轻量的 Host 插件：通过 `apply(ctx)` 导出 Cordis 插件，在 `/theme-neon` 路由提供 `cyberpunk.css`、`cyberpunk.js`、字体与 favicon，并在每个已认证的 `index.html` 响应 `</head>` 前注入样式与 HUD 脚本，同时清理旧版 dist 补丁标签以避免重复加载。`cordis.patch.yml` 声明 bundle 条目，因此 `dsh plugin add` 后无需手动编辑 profile。

不修改 DSH 安装目录的 `dist/index.html`，普通 `dsh` 包升级不会丢失主题。

## 兼容与运行要求

- 目标：DeepSeek Harness Web UI（`web` profile），已实测 `0.4.0-rc.1`；依赖 `ctx.webServer.tapIndex` 与 `ctx.webServer.register`。
- 平台：Linux / macOS / Windows（Node >= 20）。
- 风险与权限：仅静态资源注入与本地 HTTP 路由注册，不访问外部服务、不修改工作区文件；DSH 前端大版本重构可能改 CSS 类名，届时组件样式需跟进适配。

## 截图

![home](screenshots/home.png)
![chat](screenshots/chat.png)
![settings](screenshots/settings.png)
![plugins](screenshots/plugins.png)
![terminal](screenshots/terminal.png)
![trajectory](screenshots/trajectory.png)
![mode-menu](screenshots/mode-menu.png)
![changed-files](screenshots/changed-files.png)
![boot](screenshots/boot.png)

## 许可证

MIT — 见 [LICENSE](LICENSE)。字体 Orbitron / Rajdhani / Share Tech Mono 采用 SIL Open Font License 1.1，见 [FONT-LICENSES.md](FONT-LICENSES.md)。
