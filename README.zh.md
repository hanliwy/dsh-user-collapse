# dsh-user-collapse

[English](README.md) | 中文

一个只修改 dsh Web UI 呈现的用户消息折叠插件。短消息保持内置气泡布局；当用户消息高度超过默认 192px（约 8 行）时，消息会折叠，并显示展开／收起控制，避免长问题占满整个对话区域。

## 功能

- **长消息控制**：用户消息和 steering 消息默认限制在 192px 高度。
- **显式展开**：折叠状态显示「展开（约 N 行）」；展开后显示「收起」。
- **保留内置能力**：图片、引用标记、附加 JSON 块、hover 时间和复制操作均保留。
- **适配主题**：使用 dsh 的 `--dsw-*` 语义令牌，支持浅色和深色皮肤。
- **不修改模型面**：不追加事件、不修改提示词，也不改变 provider 请求。

## 安装

### 从本地 checkout 安装

在插件目录中执行：

```sh
dsh plugin --profile web add link:$(pwd)
```

或者从 DeepSeek Harness checkout 执行：

```sh
pnpm dsh plugin --profile web add ../dsh-user-collapse
```

安装或移除 bundle 后重启 Web profile：

```sh
./restart.sh
```

插件目录已经包含构建好的 `lib/` 和 `client/` 产物，执行 `dsh plugin add` 时不需要重新构建。

### 从 GitHub 安装

仓库发布后，可以直接从 GitHub 安装：

```sh
dsh plugin --profile web add github:hanliwy/dsh-user-collapse
```

GitHub 源码安装需要把生成的 `client/client.js` 和 `lib/` 产物一起提交到仓库。包内的 `prepare` 脚本可以在安装环境允许执行包脚本时重新构建它们。

## 行为

只有当用户消息实际渲染高度超过 192px 时，插件才会折叠气泡。折叠边缘使用与气泡背景一致的渐隐效果。展开按钮支持键盘聚焦，并提供 `aria-expanded` 状态。

展开文案会显示近似渲染行数。行数根据气泡实际内容测量，因此窗口宽度导致换行变化时，显示值会随实际内容更新。

复制消息时使用原始用户文本，不会把展开／收起文案或时间一起复制进去。

## 实现机制

这是一个可安装的 dsh bundle，同时包含浏览器客户端部分：

- `cordis.patch.yml` 插入 `dsh-user-collapse` Loader 行。
- `dsh.client` 声明 Web 客户端模块及其对 `conversation.chat.node` 的依赖。
- 客户端用 priority `-1` 对 `user` 和 `steering` 两个 keyed renderer 注册 shadow。dsh 内置 renderer 使用默认 priority `0`，因此插件挂载时由更低 priority 的插件 renderer 生效。
- 移除 bundle 后，注册会被释放，内置 renderer 自动恢复。

外部 bundle 目录结构参考了 [dsh-skins](https://github.com/DamonKoy/dsh-web-ui/tree/main/packages/dsh-skins)：Node Loader 入口、`dsh.bundle` patch，以及预构建的浏览器客户端产物。

## 构建与类型检查

```sh
npm install
npm run typecheck
npm run build
```

构建产物：

```text
lib/index.js
lib/types/index.d.ts
client/client.js
client/client.js.map
```

## Model Experience

无。本插件只修改浏览器呈现，不添加工具、system prompt 文本、模型可见上下文或持久会话事件。

### KV Cache effect

无。本插件不改变任何模型请求或提示词前缀。

## Known Limitations and Deferred Work

- **仅支持 Web UI**：插件依赖 dsh Web conversation slot，在 headless 或非 Web profile 中不生效。
- **接管内置 renderer**：插件 shadow 当前的 `user` 和 `steering` keyed renderer。如果 dsh 修改 renderer props 或 slot 约定，本插件可能需要兼容性更新。
- **默认高度固定**：当前默认值为 192px，尚未提供运行时可配置高度的设置项。
- **引用图标**：引用标签仍会显示为 chip，但外部 bundle 不导入内置 conversation 包的私有引用图标组件。
