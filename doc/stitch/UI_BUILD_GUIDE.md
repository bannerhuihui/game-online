# 微信小游戏 UI 搭建规范（大厅 & 新游戏参考）

> 适用：`game-platform-client`、Stitch 设计稿、`lobbypage.md` 节点规范  
> 背景：SDK 联调已通过，但微信开发者工具里大厅「能跑但不像产品」——本文说明**根因**和**唯一靠谱的工程路径**。

---

## 1. 现象（你现在的截图）

| 现象 | 说明 |
|------|------|
| 顶栏头像/昵称不见 | Header 区域内容跑飞到屏幕**中部** |
| 金币/钻石在游戏卡片旁边 | WalletGroup 与卡片叠在同一高度 |
| 中间大块空白 | ScrollView 内容高度未撑满，且只有 1 张卡片 |
| 只有细黄条 + 文字 | 公告 Banner 在滚动区里，真正的 Header 不在顶部 |
| 整体像线框 | 无切图/Prefab，Graphics 画框 + emoji 占位 |

**结论：不是 SDK 问题，不是 Stitch 配色没写进代码，而是 UI 构建方式本身不适合微信小游戏。**

---

## 2. 根因（技术层面）

### 2.1 用代码在 `onLoad` 里「动态造 UI」

当前 `LobbyPage.ts` 在运行时：

- `new Node()` + `setPosition(-designW/2 + …)` 手算坐标  
- 给父节点挂 `Widget` 四边拉伸  
- 子节点在同一帧用**绝对偏移**布局  

在 Cocos Creator + 微信里会出现：

1. **Widget 首帧未生效**：`onLoad` 里创建 Widget 后，对齐要在下一帧或手动 `updateAlignment()` 才正确；子节点已按「父节点还在屏幕中心」算好坐标 → **顶栏内容出现在屏幕中间**（与截图一致：425/10 金币在卡片旁）。  
2. **坐标系假设错误**：代码假设父节点中心 = 屏幕中心 = 720 宽的一半；Widget 拉伸后父节点锚点/尺寸变了，手算偏移全部失效。  
3. **嵌套 ScrollView + Layout**：滚动区、网格区各算各的高度，内容少时出现**大面积留白**。

### 2.2 设计分辨率与 Stitch 不一致的历史债

| 项 | Stitch / 微信 | 项目曾用 |
|----|---------------|----------|
| 方向 | **竖屏** | 1280×720 **横屏** |
| 画布 | 720×1280 一类 | 1280×720 |
| 相机清屏 | `#f9f9ff` | 默认 **黑色**（曾出现大黑边） |

已在代码里部分修正，但**仅靠运行时改 Canvas 尺寸**仍不稳定，必须在**项目设置 + 场景文件**里统一。

### 2.3 没有美术资源层

Stitch `code.html` 依赖：

- 切图、圆角卡片、阴影  
- Prefab 实例化  
- 可选 BitmapFont  

我们只用 `Graphics.fillRect` + Label，**永远不可能** 1:1 还原设计稿；只能「结构像」，不能「质感像」。

---

## 3. 行之有效的方案（推荐，以后新游戏都按这个来）

### 原则：**编辑器搭 UI，脚本只绑数据**

```
❌ 不要在 onLoad 里 new Node 拼整页 UI
✅ 在 Cocos 编辑器里按 lobbypage.md 搭好节点树 + Prefab
✅ 脚本里 @property 引用节点，只改 Label.string / Sprite / 列表刷新
```

这与 V10 任务书、`lobbypage.md` 的 Prefab 化思路一致，也和 Stitch 工作流一致（HTML 是视觉稿，Cocos 里是 Prefab）。

---

## 4. 标准工程配置（一次性，全项目统一）

### 4.1 项目设计分辨率

**Cocos Creator → 项目 → 项目设置 → 项目数据：**

| 配置 | 值 |
|------|-----|
| 设计宽 | **720** |
| 设计高 | **1280** |
| 适配 | **Fit Height**（竖屏小游戏常用） |

所有 `*.scene` 的 Canvas `UITransform` 均为 **720 × 1280**。

### 4.2 相机

- **Clear Flags**：Solid Color  
- **Clear Color**：`#f9f9ff`（与 `LobbyTheme.background` 一致）  

避免微信容器外缘露黑。

### 4.3 微信开发者工具

- 勾选「不校验合法域名…」  
- 模拟器选 iPhone 竖屏  

---

## 5. 标准场景节点树（复制此结构）

对齐 `doc/stitch/lobbypage.md`，**在编辑器里建一次**，保存为 `LobbyScene.scene` + Prefab。

```text
Canvas (720×1280, Widget 四边 0)
├── Camera                    ← 清屏 #f9f9ff
├── Background                ← Sprite 铺满 或 单色
├── SafeArea                  ← Widget 四边 0，预留刘海（top 可 40~88）
│   ├── Header                ← Widget: top=0, height=96, 左右 0
│   │   ├── UserGroup         ← Layout Horizontal
│   │   │   ├── SpAvatar
│   │   │   └── LabNickname
│   │   └── WalletGroup       ← Layout Horizontal
│   │       ├── CoinItem      ← Prefab
│   │       └── DiamondItem   ← Prefab
│   ├── ScrollBody            ← Widget: top=96, bottom=112, 左右 0
│   │   └── view (Mask)
│   │       └── Content       ← Layout Vertical, spacing 16
│   │           ├── BannerArea
│   │           ├── QuickStart
│   │           │   ├── TitleRow
│   │           │   └── GameScroll (ScrollView 横向)
│   │           └── MainGallery
│   │               ├── Title
│   │               └── GridContent   ← Layout Grid 2列
│   ├── FooterNav               ← Widget: bottom=0, height=112
│   │   └── NavContainer
│   ├── FabColumn               ← Widget: right=24, bottom=128
│   └── Layer_Popup / Layer_Top ← 默认 active=false
└── LobbyPage (脚本挂 Canvas 或 SafeArea)
```

**要点：**

- Header / Footer 用 **Widget 钉死**，不用手算 `setPosition(-360+…)`  
- **只有中间 ScrollBody 滚动**，不要 Scroll 里再套多层 Scroll（最近玩过横滑除外）  
- Grid 用 **Layout GRID 2 列**，卡片用 **Prefab**

---

## 6. Prefab 清单（大厅）

| Prefab 路径 | 用途 |
|-------------|------|
| `assets/prefabs/lobby/item_wallet_chip.prefab` | 金币/钻石胶囊 |
| `assets/prefabs/lobby/item_game_icon.prefab` | 最近玩过小图标 |
| `assets/prefabs/lobby/item_game_card.prefab` | 精选游戏卡片 |
| `assets/prefabs/lobby/panel_footer_nav.prefab` | 底部导航 |
| `assets/prefabs/common/panel_loading.prefab` | 全屏 Loading |

资源目录（与 lobbypage.md 一致）：

```text
assets/textures/lobby/     ← Stitch 导出切图
assets/textures/common/
assets/prefabs/lobby/
```

---

## 7. 脚本职责（LobbyPage 应收敛为）

```typescript
@ccclass('LobbyPage')
export class LobbyPage extends Component {
    @property(Label) labNickname: Label;
    @property(Label) labGold: Label;
    @property(Node) gridContent: Node;      // Layout Grid 容器
    @property(Prefab) gameCardPrefab: Prefab;

    async onLoad() {
        Platform.ensureInit();
        await this.refreshHeader();
        await this.refreshGameList();
    }
    // 只负责：请求 SDK → 改文本 → instantiate 卡片 prefab
}
```

**禁止：** `buildPageTree()`、`new Node()` 拼 UI、`Graphics` 画整页。

---

## 8. 新游戏接入参考（复制清单）

每上新一款小游戏，按下面做即可，无需再改 UI 框架：

1. **后端** `game.list` 增加一条（gameCode / gameName / icon URL）  
2. **资源** `assets/textures/games/icon_{gameCode}.png` 或使用后端 icon URL  
3. **场景** `assets/scenes/games/{GameCode}Scene.scene`（游戏内 UI 同样编辑器搭建）  
4. **入口** 大厅 `item_game_card` 点击 → `SceneRouter.goto('{GameCode}Scene')`  
5. **不修改** Header / Footer / Scroll 结构  

---

## 9. 当前代码库建议处理方式

| 文件 | 建议 |
|------|------|
| `LobbyPage.ts` | **逐步废弃** `buildPageTree()`，改为 `@property` 绑定编辑器节点 |
| `GameCardItem.ts` | 逻辑保留，迁到 Prefab 上的组件 |
| `ScreenFit.ts` | 保留：相机清屏、SafeArea 工具 |
| `LobbyTheme.ts` | 保留：颜色/字号令牌，与 DESIGN.md 同步 |

**短期**：在编辑器按第 5 节搭好 `LobbyScene`，脚本只接 SDK 数据，即可接近 Stitch 效果。  
**中期**：从 Stitch 导出 PNG → `textures/lobby/` → 替换 Prefab 里的 Sprite。

---

## 10. 验收标准（微信开发者工具）

- [ ] 无黑边，全屏 `#f9f9ff`  
- [ ] 头像+昵称+金币在**最顶部**一行，不与游戏卡片重叠  
- [ ] 公告在 Header 下方，可滚动  
- [ ] 精选游戏 2 列网格，卡片等大，无中间大块空白（至少视觉填满一屏）  
- [ ] 底栏贴底，FAB 在底栏上方右侧  
- [ ] 换 iPhone / Android 竖屏比例无错位  

---

## 11. 一句话总结

> **微信小游戏 UI = 编辑器 Prefab + 竖屏 720×1280 + Widget 钉死头尾 + 中间单 Scroll。**  
> 用代码动态拼 UI 只能做 SDK 验证/demo，**不能**作为产品大厅方案；新游戏复制同一套场景模板即可。

---

相关文档：

- [lobbypage.md](./lobbypage.md) — 节点命名与层级  
- [DESIGN.md](./DESIGN.md) — Stitch 色板与圆角  
- [code.html](./code.html) — 视觉参考（浏览器打开）
