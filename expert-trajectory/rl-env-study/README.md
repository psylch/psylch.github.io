# RL 环境自学站

个人学习笔记，发布在 https://psylch.github.io/expert-trajectory/rl-env-study/ 。

## 本地预览

只看本站：

```bash
portless rl-env-study bun server.ts
```

在 Pages 仓库里连同站内其他页面一起看（侧栏的「同站相关」是绝对路径，要这样才能点通）：

```bash
SITE_ROOT=<Pages 仓库根目录> portless pages-preview bun server.ts
```

不需要构建。`server.ts` 是一个很小的 Bun 静态服务器，端口由 portless 通过 `PORT` 传入，单独运行时默认 4174，并关闭缓存，改完文件刷新就能看到。

## 发布

本站是 Pages 仓库里的 `expert-trajectory/rl-env-study/` 目录，提交并推送到 `main` 即发布。站点主页 `index.html` 的 Research 一节有本站入口。

公开发布的内容规则：不写合作方或客户的公司名、项目名、角色名、人名；不写内部文件路径；不放内部数据截图；不写个人去向。「在你的工作里」框只描述是哪类工作，或指向本站公开的页面。

## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | 导读：全站结构图、建议先读的三页、阅读约定 |
| `a-anatomy.html` … `i-path.html` | 九章正文（A 全景 → I 学习路径与术语表） |
| `style.css` | 全站样式：配色变量、暗色模式、组件、SVG 图的样式类 |
| `site.js` | 页面外壳：顶栏、章节导航、本页目录、上一章/下一章、搜索、主题切换 |
| `server.ts` | 本地静态服务 |

## 加内容

### 在已有章节里加一节

直接在页面里写 `<h2>` / `<h3>`。右侧「本页」目录和全站搜索都会自动收录，不用登记。

### 新增一章

1. 在 `site.js` 顶部的 `CHAPTERS` 数组里加一行（文件名、字母、标题）。导航、上一章/下一章和搜索都从这里读。
2. 复制一个现有章节当骨架，保留：
   - `<head>` 里的字体、`style.css`、`site.js`
   - `<main class="doc">` 和开头的 `.ch-head`
   - `.q3`：「读完你应该能回答」三个问题
   - 正文的 `.concept`（解决什么问题 / 定义）和 `.mine`（「在你的工作里」，写到具体文件路径）
   - 结尾的 `.quiz` 自测

### 常用组件

| 写法 | 效果 |
|---|---|
| `<div class="mine">` | 绿色「在你的工作里」框 |
| `<div class="note infer">` / `warn` / `key` | 我的推断 / 容易错 / 要点 |
| `<details class="fold">` | 折叠块 |
| `<figure class="fig"><div class="canvas"><svg>…` | 手绘风格图；框用 `s-box`、`s-c1`…`s-c7`、`s-hot`，线用 `s-line`（`dash` 虚线），文字用 `t-b`、`t-s`、`t-xs`、`t-c1`…`t-c7`、`mono` |
| `<span class="tag paper full">论文·读原文</span>` | 来源标签。类型：`paper` 论文、`doc` 官方文档、`repo` 仓库、`blog` 博客；`full` 实线（读了原文）、`abs` 虚线（只看到摘要） |
| `<span class="inf">推断</span>` | 行内标注编写者的引申 |

SVG 只用上面这些类，不写死颜色，亮色和暗色模式就都能读。

## 待补

- F 章 `#pending` 一节：要写的一家公司还没确认。确认后把占位框换成正文，再去掉 `index.html` 里 F 卡片上的「一家待确认」标记。
- 外部事实的核对日期是 2026-12-05。Harbor、各仿真器、各家模型变化很快，引用前先打开链接看当前版本。
