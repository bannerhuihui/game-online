# LobbyScene 编辑器搭建详细步骤

> Cocos Creator **3.8.8** · 竖屏微信小游戏 · 约 **1～2 小时**  
> 脚本组件：**LobbyPageEditor**（已提供，只绑数据，不拼 UI）

---

## 开始之前

| 项 | 要求 |
|----|------|
| 打开项目 | Dashboard → 打开 `game-platform-client` |
| 后端 | 本地 `8080` 已启动，`WECHAT_MOCK_ENABLED=true` |
| 参考 | 浏览器打开 `doc/stitch/code.html` 对照布局 |

---

## 第 0 步：项目设计分辨率（只做一次）

1. 菜单 **项目 → 项目设置 → 项目数据**
2. 设置：

| 字段 | 值 |
|------|-----|
| 设计宽 | **720** |
| 设计高 | **1280** |
| 适配高度 | **勾选**（Fit Height） |
| 适配宽度 | **不勾选** |

3. 点 **关闭** 保存

---

## 第 1 步：打开并清理 LobbyScene

1. **资源管理器** → `assets/scenes/LobbyScene.scene` → **双击打开**
2. **层级管理器** 选中 **Canvas**
3. 若 Canvas 下有多余节点（`Background`、`Header`、`Layer_Base` 等）→ 删除（**保留 Camera**）  
   - 若只有 `Camera` → **不用删**
4. **改设计分辨率（Canvas 宽高在这里改，节点上是锁住的）**  
   - 菜单 **项目 → 项目设置 → 项目数据**  
   - 设计宽 **720**、设计高 **1280**  
   - **勾选**「适配高度 / Fit Height」  
   - **不要勾**「适配宽度 / Fit Width」  
   - 关闭后看 Canvas 的 UITransform 应变为 **720 × 1280**
5. Canvas 上 **Widget** 四边设为 **0**（Top/Bottom/Left/Right）  
6. **LobbySceneCtrl** 可保留，等第 10 步搭完 UI 再绑属性

> ⚠️ 不要在 Canvas 的 UITransform 里硬改宽高——Cocos 3.8 里 Canvas 尺寸跟项目设计分辨率绑定，显示为灰色/锁住是正常现象。

---

## 第 2 步：设置相机（消除黑边）

1. 选中 **Canvas → Camera**
2. **属性检查器 → Camera**：
   - **Clear Flags**：`SOLID_COLOR`
   - **Color**：R=249, G=249, B=255, A=255（即 `#f9f9ff`）

---

## 第 3 步：创建 SafeArea 根容器

1. 选中 **Canvas** → 右键 → **创建 → 空节点**
2. 命名为 **`SafeArea`**
3. 添加组件 **Widget**：
   - 勾选 **Top / Bottom / Left / Right**
   - 四边数值均为 **0**
   - **Align Mode**：`ON_WINDOW_RESIZE`

> 以后所有 UI 都挂在 `SafeArea` 下，不要直接挂 Canvas（除 Camera 外）。

---

## 第 4 步：顶栏 Header（头像 + 昵称 + 金币）

### 4.1 创建 Header 节点

1. 选中 **SafeArea** → 创建空节点 → 命名 **`Header`**
2. **UITransform**：宽 **720**，高 **96**
3. **Widget**：
   - 勾选 **Top、Left、Right**
   - **Top = 0**，**Left = 0**，**Right = 0**
   - **不勾 Bottom**（高度由 UITransform 决定）

### 4.2 左侧 UserGroup

1. **Header** 下创建空节点 **`UserGroup`**
2. **UITransform**：宽 **360**，高 **80**
3. **Widget**：勾 **Left**，**Left = 24**，**Vertical Center = 0**

4. **UserGroup** 下创建 **2D 对象 → Sprite**，命名 **`SpAvatar`**
   - 尺寸 **72 × 72**
   - 暂时用纯色或占位图
   - **Widget**：Left=0，Vertical Center=0

5. **UserGroup** 下创建 **2D 对象 → Label**，命名 **`LabNickname`**
   - 文字：`SDK验证`（占位）
   - 字号：**34**，颜色 `#161c28`
   - 放在头像右侧（X 约 **90**）
   - **Widget**：Left=90，Vertical Center=0

### 4.3 右侧 WalletGroup

1. **Header** 下创建空节点 **`WalletGroup`**
2. **UITransform**：宽 **320**，高 **56**
3. **Widget**：勾 **Right**，**Right = 24**，**Vertical Center = 0**
4. 添加 **Layout**：
   - Type：**HORIZONTAL**
   - Spacing X：**10**

5. **WalletGroup** 下创建空节点 **`CoinItem`**
   - UITransform：**150 × 48**
   - 子节点 **Label** 命名 **`LabValue`**，文字 `0`，字号 **28**
   - 添加 **Button**（后面绑金币点击）
   - 复制一份命名 **`DiamondItem`**（钻石，可暂不绑点击）

---

## 第 5 步：中间滚动区 ScrollBody

### 5.1 滚动容器

1. **SafeArea** 下创建空节点 **`ScrollBody`**
2. **Widget**：
   - 勾 **Top、Bottom、Left、Right**
   - **Top = 96**（Header 高度）
   - **Bottom = 112**（Footer 高度）
   - **Left = 0**，**Right = 0**
3. 添加 **ScrollView**：
   - Horizontal：**不勾**
   - Vertical：**勾**
   - Inertia：**勾**

### 5.2 view + Content（ScrollView 标准结构）

1. **ScrollBody** 下创建空节点 **`view`**
   - **UITransform** 与 ScrollBody 同大（可 Widget 四边 0）
   - 添加 **Mask**（必须，否则内容溢出）

2. **view** 下创建空节点 **`Content`**
   - **UITransform** 宽 **720**，高 **900**（可后续调大）
   - **Anchor Y = 1**（锚点在上）
   - 添加 **Layout**：
     - Type：**VERTICAL**
     - Resize Mode：**CONTAINER**
     - Spacing Y：**20**
     - Padding Top/Bottom：**16**，Left/Right：**24**

3. 选中 **ScrollBody** 的 **ScrollView** 组件  
   → **Content** 拖成 **`Content`** 节点

---

## 第 6 步：Content 里的三个区块

### 6.1 公告 BannerArea

1. **Content** 下创建空节点 **`BannerArea`**
2. UITransform：**672 × 52**
3. 子节点 **Label** 命名 **`LabBanner`**
   - 文字：`📢 欢迎来到 PlayHub！`
   - 字号 **28**，颜色 `#705e00`
   - 水平居中

### 6.2 最近玩过 QuickStart

1. **Content** 下创建 **`QuickStart`**（高 **200**）

2. 其下 **Label** **`Title`**：文字 `最近玩过`，字号 **40**，左对齐

3. 其下创建 **`GameScroll`**
   - UITransform 高 **140**
   - 添加 **ScrollView**（**Horizontal 勾**，Vertical 不勾）
   - 结构：`GameScroll → view(Mask) → Content`
   - **Content** 加 **Layout HORIZONTAL**，Spacing **16**

4. **Content** 下可放 **Label** 占位：`暂无记录，去玩一局吧`（脚本会动态填充图标）

### 6.3 精选游戏 MainGallery

1. **Content** 下创建 **`MainGallery`**

2. 其下 **Label**：`精选游戏`，字号 **40**

3. 其下创建空节点 **`GridContent`**（重要！脚本要绑定）
   - UITransform 宽 **672**，高 **600**
   - **Layout**：
     - Type：**GRID**
     - Constraint：**FIXED_COL**
     - Constraint Num：**2**
     - Spacing X/Y：**16**

> 游戏卡片由脚本 `GameCardItem.create()` 自动生成在 `GridContent` 里。

---

## 第 7 步：底栏 FooterNav

1. **SafeArea** 下创建 **`FooterNav`**
2. UITransform：宽 **720**，高 **112**
3. **Widget**：勾 **Bottom、Left、Right**，**Bottom = 0**

4. 其下创建 **`NavContainer`**，加 **Layout HORIZONTAL**，Spacing **24**

5. 创建三个按钮（**2D 对象 → Button** 或 空节点+Button+Label）：

| 节点名 | 文字 | 说明 |
|--------|------|------|
| `BtnNavHome` | 首页 | 可设黄色底表示选中 |
| `BtnNavTask` | 任务 | |
| `BtnNavProfile` | 我的 | |

每个按钮 UITransform 约 **200 × 80**

---

## 第 8 步：浮动按钮（可选）

1. **SafeArea** 下创建 **`FabColumn`**
2. **Widget**：**Right = 24**，**Bottom = 128**

3. 两个圆形按钮：
   - **`BtnFabRank`**（🏆 排行榜）
   - **`BtnFabGift`**（🎁 任务/礼包）

尺寸约 **96 × 96**

---

## 第 9 步：弹窗 & Loading

### Layer_Popup

1. **SafeArea** 下创建 **`Layer_Popup`**
2. Widget 四边 **0**（全屏）
3. **默认取消勾选 Active**（隐藏）
4. 子节点半透明底 + 面板 **`LabPopup`**（Label）+ **`BtnPopupClose`**（Button「关闭」）

### Layer_Top

1. **SafeArea** 下创建 **`Layer_Top`**
2. Widget 四边 **0**
3. **默认 Active 取消勾选**
4. 子节点 **`LabLoading`**，文字 `加载中...`

---

## 第 10 步：挂载脚本并绑定属性（关键）

1. 选中 **Canvas**（或 **SafeArea**，推荐 **Canvas**）
2. **添加组件** → 搜索 **`LobbyPageEditor`** 或 **`LobbySceneCtrl`**
3. 在 **属性检查器** 中，把节点拖到对应槽位：

| 脚本属性 | 拖入节点 |
|----------|----------|
| Lab Nickname | `LabNickname` |
| Sp Avatar | `SpAvatar` |
| Lab Gold | `CoinItem/LabValue` |
| Lab Diamond | `DiamondItem/LabValue` |
| Lab Banner | `LabBanner` |
| Quick Content | `GameScroll/view/Content` |
| Grid Content | `GridContent` |
| Layer Popup | `Layer_Popup` |
| Lab Popup | `Layer_Popup/LabPopup` |
| Layer Top | `Layer_Top` |
| Lab Loading | `Layer_Top/LabLoading` |
| Btn Coin | `CoinItem` 上的 Button |
| Btn Nav Home | `BtnNavHome` |
| Btn Nav Task | `BtnNavTask` |
| Btn Nav Profile | `BtnNavProfile` |
| Btn Fab Rank | `BtnFabRank` |
| Btn Fab Gift | `BtnFabGift` |
| Btn Popup Close | `BtnPopupClose` |

4. **Cmd+S** 保存场景

---

## 第 11 步：预览与构建

### 编辑器预览

1. 点击顶部 **▶ 播放**
2. 检查：
   - 头像/昵称/金币在 **最顶部**
   - 中间可 **上下滚动**
   - 底栏贴底
   - 无大块黑边

> 浏览器预览无法请求真实后端；要看 SDK 数据请构建微信。

### 构建微信

1. **项目 → 构建发布 → 微信小游戏**
2. **参与构建场景** 勾选 `LobbyScene`
3. **起始场景**：`LoginScene`（或临时选 `LobbyScene` 只测大厅）
4. **构建** → 微信开发者工具导入 `build/wechatgame`
5. **详情 → 本地设置 → 不校验合法域名**

---

## 第 12 步：验收清单

- [ ] 顶栏：昵称 + 金币 + 钻石在顶部一行，**不在游戏卡片旁**
- [ ] 公告在 Header 下方
- [ ] 精选游戏 **2 列**卡片
- [ ] 点 **Play** 能进水果合成
- [ ] 底栏三个 Tab 可点
- [ ] 背景全屏 `#f9f9ff`，无黑边

---

## 常见问题

### Q：播放后顶栏还是乱跑？

- 确认已 **删除** 旧版代码生成的节点  
- 确认用的是 **LobbyPageEditor**，且属性 **全部绑定**  
- Header/Footer 必须用 **Widget** 钉死，不要手填绝对坐标

### Q：GridContent 里没有卡片？

- 检查 **Grid Content** 是否绑对  
- 后端 `game.list` 是否有数据  
- 看微信 Console 有无 `[HttpClient]` 报错

### Q：和 Stitch 还不够像？

- 正常。下一步把 Stitch 切图放进 `assets/textures/lobby/`  
- 用 **Sprite** 替换纯色块，用 **Prefab** 替换 `GameCardItem` 代码卡片

### Q：新游戏怎么加？

1. 后端 `game.list` 加一条  
2. 不用改 Header/Footer  
3. 脚本会自动在 `GridContent` 多一张卡片  
4. 新游戏场景：`SceneRouter.goto('XxxScene')` 在 `LobbyPageEditor.enterGame` 里加分支

---

## 节点树速查（完成后应类似）

```text
Canvas
├── Camera
└── SafeArea
    ├── Header
    │   ├── UserGroup → SpAvatar, LabNickname
    │   └── WalletGroup → CoinItem, DiamondItem
    ├── ScrollBody → view → Content
    │   ├── BannerArea → LabBanner
    │   ├── QuickStart → GameScroll → view → Content
    │   └── MainGallery → GridContent
    ├── FooterNav → NavContainer → BtnNav*
    ├── FabColumn → BtnFab*
    ├── Layer_Popup
    └── Layer_Top
```

---

相关文档：

- [UI_BUILD_GUIDE.md](./UI_BUILD_GUIDE.md) — 为什么要编辑器搭 UI  
- [lobbypage.md](./lobbypage.md) — 命名规范  
- [code.html](./code.html) — Stitch 视觉稿
