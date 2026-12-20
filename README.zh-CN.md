# 鲸鱼脉动（Kit Pulse）

**输入框下的一只活鲸鱼，实时显示当前会话状态。**

[English](README.md) · [Русский](README.ru.md) · 中文

![“鲸鱼脉动”演示：鲸鱼下潜、等您说“好”，然后打盹](assets/demo/kit-pulse-zh-CN.gif)

*循环：下潜中 → 等您说“好” → 打盹中。*

“鲸鱼脉动”为 DeepSeek Harness 的 `conversation.composer.dock` 插槽添加一个紧凑的胶囊式水族箱。它位于输入框下方的文档流中，与内置的 `activity`、`usage` 并排，不会替换它们，也不会遮挡输入区。胶囊最大为 360 × 52 CSS 像素；窄屏时会收缩为只有鲸鱼，说明文字仍保留在 `aria-label` 中。

## 状态

优先级从高到低：

1. **等您说“好”**（`pendingInteraction !== undefined`）。鲸鱼停住，睁大眼睛看向您，光晕变为琥珀色。
2. **下潜中**（`running === true`）。鲸鱼游动、轻轻摇摆，尾巴和胸鳍随之摆动，气泡加快上升，光晕变为青绿色。
3. **故障 — 查看日志**（`completionFailed === true`，且以上两种状态都未激活）。可选的附加状态：红色微颤与光晕。
4. **打盹中** —— 其他情况，包括状态尚未到达时。鲸鱼闭眼慢慢呼吸，气泡缓缓上升，配色为柔和、低饱和的深蓝。

等待交互时气泡暂停，缓慢的波浪继续荡漾。所有动画都用 CSS 实现。启用 `prefers-reduced-motion: reduce` 时，动画会关闭，静态状态线索仍然保留：姿态、眼睛、光晕颜色与文字。

界面文案和 `aria-label` 提供俄语、英语和简体中文；其他 DSH 语言回退到英语。各语言 README 中的 GIF 演示均采用对应语言；下方静态截图使用俄语界面。

![会话空闲时打盹的鲸鱼和“打盹中”文字](assets/screenshots/idle.png)

![DSH 浅色主题下的“鲸鱼脉动”](assets/screenshots/light-theme.png)

## 安装

1. 在 DeepSeek Harness 中打开 **插件 → 添加插件**（英文界面为 **Plugins → Add plugin**）。
2. 输入 GitHub 来源 `github:Smyshnikof/dsh-kit-pulse` 并确认。
3. 在已安装插件列表中启用 **鲸鱼脉动**。

社区目录收录后，也可以在内置的 **Plugin Market / 发现** 中一键安装。

插件自包含：不需要构建步骤，没有 npm 依赖，也没有安装脚本。需要具备 `conversation.composer.dock` 插槽与 `uiSession.sessionStatus` 的 DSH 版本；已在 DeepSeek Harness 0.3.0-rc.4（Windows 桌面版）上测试。

### 关闭或移除

打开 **插件**，找到 **鲸鱼脉动** 并关闭开关。胶囊会立即消失，`activity`、`usage` 和输入区不受影响。再次打开同一开关即可恢复。移除插件包同样可行，不会影响本仓库。

## 工作原理

- 在 `conversation.composer.dock` 中注册自己的条目：`id: kit-pulse`、`order: 20`。
- 仅通过插槽标准属性 `sessionId` 和 `useSessionStatus(snapshot => snapshot.get(sessionId))` 读取当前会话的标准 `SessionStatus`。
- 客户端注入列表包含 `slots`、`locale`、`uiSession` 和 `uiSession.sessionStatus`。
- 使用 DSH 浏览器模块表中的 React 与标准插槽属性，不导入任何 DSH 内部包。
- 在组件内渲染局部 `<style>` 与原创内联 SVG。不使用表格、表单、文件访问、存储、网络请求或额外计时器，也不添加工具、提示词或会话事件。

鲸鱼剪影、喷泉、波浪和气泡均为原创图形；鲸鱼并非基于 DeepSeek 标志。

## 开发

没有打包器。`client.js` 是供 DSH 模块加载器使用的普通浏览器模块定义；`index.js` 是空的宿主端。

```sh
npm test
```

这项冒烟测试只使用 Node 内置模块。它用模拟的 React 运行时加载客户端定义，检查插槽注册、所有语言词典、状态优先级、文字与 `aria-label`、SVG 部件、窄屏与 `prefers-reduced-motion` 规则，以及代码中不存在网络请求、表单和表格。

```text
client.js          浏览器端：插槽条目、鲸鱼、CSS 动画、RU/EN/ZH 文案
index.js           宿主端（空实现）
cordis.patch.yml   插入 kit-pulse 行
package.json       DSH bundle/client 清单及公开元数据
locale/            插件管理器元数据：en、ru、zh
icon.svg           DSH 使用的原创鲸鱼图标
assets/            市场用位图图标与真实界面截图
screenshots.json   市场截图列表
test/smoke.cjs     离线冒烟测试
README*.md         英语、俄语和简体中文文档
```

## 许可证

[MIT](LICENSE) © 2026 Egor Smyshnikov
