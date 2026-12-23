# 鲸鱼脉动（Kit Pulse）

**输入框下的一只活鲸鱼，实时显示当前会话状态。**

[English](README.md) · [Русский](README.ru.md) · 中文

![“鲸鱼脉动”演示：鲸鱼下潜、等您说“好”、显示红色故障，然后打盹](assets/demo/kit-pulse-zh-CN.gif)

*循环：下潜中 → 等您说“好” → 故障 — 查看日志 → 打盹中。*

“鲸鱼脉动”为 DeepSeek Harness 的 `conversation.composer.dock` 插槽添加一个紧凑的胶囊式水族箱。它位于输入框下方的文档流中，与内置的 `activity`、`usage` 并排，不会替换它们，也不会遮挡输入区。胶囊最大为 360 × 52 CSS 像素；窄屏时会收缩为只有鲸鱼，说明文字仍保留在 `aria-label` 中。

## 状态

优先级从高到低：

1. **等您说“好”**（`pendingInteraction !== undefined`）。鲸鱼停住，睁大眼睛看向您，光晕变为琥珀色。
2. **下潜中**（`running === true`）。鲸鱼游动、轻轻摇摆，尾巴和胸鳍随之摆动，气泡加快上升，光晕变为青绿色。
3. **故障 — 查看日志**（`completionFailed === true`，且以上两种状态都未激活）。可选的附加状态：红色微颤与光晕。
4. **打盹中** —— 其他情况，包括状态尚未到达时。鲸鱼闭眼慢慢呼吸，气泡缓缓上升，配色为柔和、低饱和的深蓝。

等待交互时气泡暂停，缓慢的波浪继续荡漾。所有动画都用 CSS 实现。启用 `prefers-reduced-motion: reduce` 时，动画会关闭，静态状态线索仍然保留：姿态、眼睛、光晕颜色与文字。

界面文案和 `aria-label` 提供俄语、英语和简体中文；其他 DSH 语言回退到英语。各语言 README 中的 GIF 演示均采用对应语言。

## 漂浮的鲸鱼

将鼠标悬停在停靠胶囊上（或用键盘聚焦它）时，其右端会出现一个小圆形按钮，内有带斜线的图钉，提示为 **分离鲸鱼**。点击后，鲸鱼会以紧凑的漂浮宠物形式进入 DSH 的全窗口覆盖层（`shell.overlay`）。可在 DSH 窗口内将它拖到任意位置。将鼠标悬停在漂浮的鲸鱼上时，其右上角会出现一个图钉圆钮，提示为 **把鲸鱼放回输入框**，点击即可将鲸鱼放回输入框。漂浮时它继续跟随当前主会话及其状态。

鼠标悬停在鲸鱼或胶囊上之前（或通过键盘聚焦按钮之前），这两个按钮都会隐藏；没有悬停功能的触屏设备上它们保持可见。两个操作使用互补的“取消图钉 / 图钉”图标，取代初稿中容易误解的箭头。

分离标志和上次位置只保存在本浏览器的 `localStorage`（`kit-pulse.floating.v1`）中，不会离开本机。窗口大小改变时，位置会被限制在可视区域内。胶囊非常窄时，分离按钮会与说明文字一起隐藏。这是 DSH 窗口内的宠物，不会在 DSH 之外打开独立的置顶窗口。

## 安装

1. 在 DeepSeek Harness 中打开 **插件 → 添加插件**（英文界面为 **Plugins → Add plugin**）。
2. 输入 GitHub 来源 `github:Smyshnikof/dsh-kit-pulse` 并确认。
3. 在已安装插件列表中启用 **鲸鱼脉动**。

社区目录收录后，也可以在内置的 **Plugin Market / 发现** 中一键安装。

插件自包含：不需要构建步骤，没有 npm 依赖，也没有安装脚本。需要具备 `conversation.composer.dock`、`shell.overlay` 插槽与 `uiSession.sessionStatus` 的 DSH 版本；已在 DeepSeek Harness 0.3.0-rc.4（Windows 桌面版）上测试。

### 关闭或移除

打开 **插件**，找到 **鲸鱼脉动** 并关闭开关。胶囊会立即消失，`activity`、`usage` 和输入区不受影响。再次打开同一开关即可恢复。移除插件包同样可行，不会影响本仓库。

## 工作原理

- 在 `conversation.composer.dock` 中注册 `id: kit-pulse`、`order: 20`，并在 `shell.overlay` 中注册 `id: kit-pulse.pet`、`order: 25`。
- 仅通过插槽标准属性 `sessionId` 和 `useSessionStatus(snapshot => snapshot.get(sessionId))` 读取当前会话的标准 `SessionStatus`；漂浮宠物使用标准 `useSessions` 钩子选择主视图中的会话。
- 客户端注入列表包含 `slots`、`locale`、`uiSession` 和 `uiSession.sessionStatus`。
- 使用 DSH 浏览器模块表中的 React 与标准插槽属性，不导入任何 DSH 内部包。
- 在组件内渲染局部 `<style>` 与原创内联 SVG。不使用表格、表单、文件访问、网络请求或额外计时器。唯一保存的数据是 `localStorage` 中 `kit-pulse.floating.v1` 下的本地界面偏好 `{ detached, x, y }`。插件不添加工具、提示词或会话事件。

鲸鱼剪影、喷泉、波浪和气泡均为原创图形；鲸鱼并非基于 DeepSeek 标志。

## 开发

没有打包器。`client.js` 是供 DSH 模块加载器使用的普通浏览器模块定义；`index.js` 是空的宿主端。

```sh
npm test
```

这项冒烟测试只使用 Node 内置模块。它用模拟的 React 运行时加载客户端定义，检查两个插槽注册、所有语言词典、状态优先级、文字与 `aria-label`、SVG 部件、窄屏与 `prefers-reduced-motion` 规则、分离/位置/持久化流程，以及代码中不存在网络请求、表单和表格。

```text
client.js          浏览器端：插槽条目、鲸鱼、CSS 动画、RU/EN/ZH 文案
index.js           宿主端（空实现）
cordis.patch.yml   插入 kit-pulse 行
package.json       DSH bundle/client 清单及公开元数据
locale/            插件管理器元数据：en、ru、zh
icon.svg           DSH 使用的原创鲸鱼图标
assets/            市场图标、英语 PNG 图库与各语言 README 动图
screenshots.json   市场截图列表
test/smoke.cjs     离线冒烟测试
README*.md         英语、俄语和简体中文文档
```

## 许可证

[MIT](LICENSE) © 2026 Egor Smyshnikov
