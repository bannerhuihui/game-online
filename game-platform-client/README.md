# game-platform-client

微信小游戏快速开发平台 — **Cocos Creator 3.8.8** 客户端。

---

## ⚠️ 重要：如何打开项目

**不要在 Dashboard 里「新建项目」！**

正确做法：

1. 打开 **Cocos Dashboard**
2. 点击 **打开其他项目**（不是「新建」）
3. 选择目录：`game-online/game-platform-client`
4. 编辑器版本：**3.8.8**

---

## 目录结构

```text
assets/scripts/
├── sdk/           平台 SDK（已完成，符合 V12 契约）
├── common/        SceneRouter、UiBuilder、常量
├── lobby/         登录/大厅/用户/排行 + SdkVerify
├── games/merge/   水果合成模板
└── templates/     游戏模板（待扩展）
assets/scenes/
├── LoginScene.scene      ← 产品入口
├── LobbyScene.scene
├── UserScene.scene
├── RankScene.scene
├── MergeGameScene.scene
└── Bootstrap.scene       ← SDK 验证（调试）
```

---

## ⚠️ 大厅 UI 为什么和 Stitch 差很多？

**不是 SDK 问题。** 根因是用代码在 `onLoad` 里动态拼 UI，Widget 首帧未对齐，顶栏会跑到屏幕中间。

**正确做法：** 在 Cocos **编辑器**里按 Prefab 搭 UI，脚本只绑数据。

→ **编辑器逐步操作**：[doc/stitch/LOBBY_SCENE_EDITOR_STEPS.md](../doc/stitch/LOBBY_SCENE_EDITOR_STEPS.md)（从零搭 LobbyScene，约 1～2 小时）

→ 原理说明：[doc/stitch/UI_BUILD_GUIDE.md](../doc/stitch/UI_BUILD_GUIDE.md)

项目已写入设计分辨率：`720×1280`，适配 **Fit Height**（`settings/v2/packages/project.json`）。

---

### 步骤 1 — 打开项目并刷新

1. Dashboard → **打开其他项目** → 选 `game-platform-client`
2. 左下 **资源管理器** → 右键 **assets** → **刷新**
3. 等脚本编译完成，**控制台** 无红色报错

### 步骤 2 — 创建 Bootstrap 场景

| # | 操作 |
|---|------|
| 1 | 菜单 **场景 → 新建场景** |
| 2 | **文件 → 保存场景** → `assets/scenes/Bootstrap.scene` |
| 3 | **层级管理器** 选中 **Canvas** → 右键 → **创建 → UI → Label** |
| 4 | 选中 **Canvas** → **添加组件 → AppBootstrap** |
| 5 | 把 **Label** 拖到 AppBootstrap 的 **Status Label** |
| 6 | **保存场景**（Cmd+S） |

### 步骤 3 — Mock 模式运行（纯前端）

临时改 `env.ts`：`useMock: true, mockLogin: false`，Creator 点 **▶ 播放**。

**成功标志：** `SDK 验证通过 (17/17) · Mock`

### 步骤 4 — 真实后端联调（路线 B，当前默认配置）

`env.ts` dev 已配置：

```typescript
useMock: false,    // 请求真实后端
mockLogin: true,   // 登录传 code:"mock"（后端 WECHAT_MOCK_ENABLED=true）
```

1. 终端确认：`bash ../doc/scripts/test-apis.sh`（13 接口全绿）
2. Cocos **assets 刷新**，等脚本编译
3. **项目 → 构建发布 → 微信小游戏** → 构建
4. **微信开发者工具** 导入构建目录
5. **详情 → 本地设置 → 勾选「不校验合法域名」**
6. AppID：`wxae7e505975eb21e9`（与后端一致；构建面板里也要填）
7. **必须关闭域名校验**（否则 `request:fail url not in domain list`）：
   - 微信开发者工具 → **详情 → 本地设置 → 勾选「不校验合法域名、web-view、TLS…」**
   - 或确认 `build/wechatgame/project.config.json` 里 `"urlCheck": false`
8. 运行 Bootstrap 场景

**成功标志：** `SDK 验证通过 (17/17) · 真实后端·Mock登录`

> 路线 B 必须用微信开发者工具，浏览器 ▶ 无法请求真实后端。

---

## 环境配置

`assets/scripts/sdk/config/env.ts`：

| 字段 | 说明 |
|------|------|
| `useMock: true` | 全 Mock，Creator 浏览器 ▶ 可用 |
| `useMock: false` + `mockLogin: true` | 路线 B：真实后端 + mock 登录 |
| `useMock: false` + `mockLogin: false` | 路线 A：真实微信登录 |
| `apiBase` | 默认 `http://127.0.0.1:8080/api` |

---

## 第二阶段：大厅 + 游戏（当前任务）

SDK 已联调通过，按 V10 任务书搭建页面。脚本会**自动创建 UI**，每个场景只需挂一个控制器。

### 场景与脚本对照

| 场景 | Canvas 挂载组件 | 作用 |
|------|-----------------|------|
| `LoginScene.scene` | **LoginSceneCtrl** | 自动登录 → 跳转大厅 |
| `LobbyScene.scene` | **LobbySceneCtrl** | 昵称、金币、游戏列表 |
| `UserScene.scene` | **UserSceneCtrl** | 用户中心 |
| `RankScene.scene` | **RankSceneCtrl** | TOP100 + 我的排名 |
| `MergeGameScene.scene` | **MergeGameCtrl** | 水果合成模板 |
| `Bootstrap.scene` | AppBootstrap | SDK 验证（可选保留） |

> `assets/scenes/` 下 5 个新场景已生成（Canvas + Camera），**还需在编辑器里挂对应脚本**。

### 步骤 1 — 挂脚本（每个场景约 1 分钟）

以 **LoginScene** 为例，其余场景同理：

1. 双击打开 `assets/scenes/LoginScene.scene`
2. 选中 **Canvas** → **添加组件** → 搜 **LoginSceneCtrl**
3. **Cmd+S** 保存场景
4. 对 Lobby / User / Rank / MergeGame 重复，挂对应 Ctrl

### 步骤 2 — 配置构建场景列表

1. **项目 → 构建发布 → 微信小游戏**
2. **参与构建场景** 勾选全部 6 个场景（或至少 Login + Lobby + User + Rank + MergeGame）
3. **起始场景** 选 **LoginScene**（产品入口；Bootstrap 仅调试用）
4. 构建 → 微信开发者工具导入运行

### 步骤 3 — 验收流程（V10 交付标准）

```
LoginScene 自动登录
    ↓
LobbyScene 显示昵称、金币、游戏列表
    ↓
点击「进入 · 水果合成」→ MergeGameScene
    ↓
点击投放水果、合成得分 →「结束并上传」
    ↓
RankScene 查看排行榜 → 返回大厅
    ↓
用户中心 查看昵称/金币/钻石
```

**成功标志：** 全流程无报错，排行榜能看到刚上传的分数。

### 场景跳转

统一走 `SceneRouter.goto('LobbyScene')`，场景名见 `common/SceneNames.ts`。

---

## 后续阶段

- 美化 UI（Prefab、头像 RemoteImage）
- 微信真实登录（`mockLogin: false`）
- 更多游戏模板

---

## 相关文档

- OpenAPI 文档：http://localhost:8080/v3/api-docs（Swagger UI：/swagger-ui.html）
- [V10 前端任务书](../doc/V10AI员工B（前端）开发任务书.md)
- [V12 SDK 契约](../doc/V12《微信小游戏快速开发平台%20SDK%20契约文档》.md)
- [V17 环境配置](../doc/V17《微信小游戏快速开发平台%20环境配置清单》.md)
