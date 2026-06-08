# LobbyPage 技术实现规范 (Cocos Creator)

## 1. 页面组件树与 UI 节点层级 (Node Hierarchy)
遵循 Cocos Creator 的 Widget 适配原则与 Prefab 化思路，建议结构如下：

```text
LobbyPage (Root: Canvas + Widget)
├── Background (Node: Sprite - 铺满背景)
├── Layer_Base (Node: Widget - 基础UI层)
│   ├── Header (Node: Layout/Horizontal - 顶部状态栏)
│   │   ├── UserGroup (Node: Widget)
│   │   │   ├── SpAvatar (Node: Sprite + Mask - 头像)
│   │   │   └── LabNickname (Node: Label - 昵称)
│   │   └── WalletGroup (Node: Layout/Horizontal - 货币区)
│   │       ├── CoinItem (Node: Prefab - 金币条)
│   │       │   ├── Icon (Node: Sprite)
│   │       │   ├── LabValue (Node: Label)
│   │       │   └── BtnAdd (Node: Button)
│   │       └── DiamondItem (Node: Prefab - 钻石条)
│   │           ├── Icon (Node: Sprite)
│   │           ├── LabValue (Node: Label)
│   │           └── BtnAdd (Node: Button)
│   ├── BannerArea (Node: PageView/Sprite - 活动轮播/公告)
│   ├── QuickStart (Node: Layout/Vertical - 最近玩过)
│   │   ├── Header (Node: Layout/Horizontal)
│   │   │   ├── Title (Node: Label)
│   │   │   └── BtnMore (Node: Button)
│   │   └── GameScroll (Node: ScrollView - 横向滚动)
│   │       └── Content (Node: Layout/Horizontal)
│   │           └── GameIconItem (Node: Prefab)
│   ├── MainGallery (Node: ScrollView - 游戏列表主区)
│   │   └── Viewport
│   │       └── Content (Node: Layout/Grid - 网格布局)
│   │           └── GameCardItem (Node: Prefab - 游戏大卡片)
│   │               ├── SpIcon (Node: Sprite)
│   │               ├── LabName (Node: Label)
│   │               ├── TagGroup (Node: Layout)
│   │               └── BtnPlay (Node: Button)
│   └── FooterNav (Node: Widget - 底部导航栏)
│       └── NavContainer (Node: Layout/Horizontal)
│           ├── NavItem_Home (Node: Button/Toggle)
│           ├── NavItem_Task (Node: Button/Toggle)
│           └── NavItem_Profile (Node: Button/Toggle)
├── Layer_Popup (Node: Widget - 弹窗叠加层)
└── Layer_Top (Node: Widget - 全局顶层/加载/跑马灯)
```

## 2. 命名规范 (Naming Conventions)

### 2.1 节点命名 (Node Naming)
采用 **功能描述 + 核心组件缩写** 的驼峰命名法（PascalCase 或 camelCase），方便在代码中引用。

| 缩写 | 组件类型 | 示例 |
| :--- | :--- | :--- |
| **Sp** | Sprite (精灵) | `SpAvatar`, `SpBg` |
| **Lab** | Label (文本) | `LabNickname`, `LabGoldCount` |
| **Btn** | Button (按钮) | `BtnStart`, `BtnClose` |
| **Node** | 普通空节点 | `NodeContainer`, `NodeRoot` |
| **Scroll** | ScrollView | `ScrollGameList` |
| **Layout** | Layout 容器 | `LayoutHeader` |
| **Pfb** | Prefab 实例 | `PfbGameCard` |

### 2.2 脚本与属性 (Scripting)
*   **脚本文件名**：`LobbyPage.ts`, `GameCardItem.ts` (大驼峰)
*   **私有变量**：`_goldCount` (下划线开头)
*   **事件回调**：`onBtnStartClick`, `onGoldUpdate` (on + 动作)

## 3. 资源命名规范 (Asset Naming)

### 3.1 文件夹结构 (Folder Structure)
```text
assets/
├── animations/ (动效资源)
├── audios/ (音乐音效)
├── prefabs/ (预制体 - 核心)
├── scenes/ (场景文件)
├── scripts/ (代码逻辑)
└── textures/ (图集/散图)
    ├── common/ (通用UI: 按钮、底框)
    ├── lobby/ (大厅专属)
    └── games/ (子游戏图标/封面)
```

### 3.2 资源文件名 (File Naming)
全部使用 **小写 + 下划线**，避免不同操作系统路径识别问题。

*   **图片**：`ui_btn_yellow_long.png`, `icon_coin.png`
*   **图集**：`lobby_atlas.plist`
*   **预制体**：`item_game_card.prefab`
*   **字体**：`font_main_bold.ttf`

## 4. 技术实现要点
1.  **Widget 适配**：`Header` 挂载 Widget 组件，设置 Top 对齐；`FooterNav` 设置 Bottom 对齐，确保在 9:16 到 19.5:9 (iPhone X) 间完美适配。
2.  **分包加载**：大厅资源放在主包，子游戏 Icon 和 Prefab 可考虑放在子包或 Remote 远程加载。
3.  **DrawCall 优化**：大厅背景和装饰图尽量打入同一图集，文本尽量使用 BitmapFont。