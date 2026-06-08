# AI员工B（前端）开发任务书

项目名称：

微信小游戏快速开发平台（Client）

技术栈：

Cocos Creator 3.8+

TypeScript

微信小游戏SDK

---

# 第一阶段目标

完成：

小游戏大厅

统一SDK

Merge模板

排行榜页面

用户中心

---

# 工程结构

client

├── lobby
├── sdk
├── common
├── templates
├── games
└── resources

---

# SDK开发

必须先完成SDK。

禁止直接调用：

wx.login

wx.request

wx.showRewardedVideoAd

---

统一封装：

Platform.login()

Platform.request()

Platform.rank.submit()

Platform.rank.top100()

Platform.config.get()

Platform.wallet.info()

---

# SDK目录

sdk

├── auth
├── network
├── wallet
├── config
├── rank
├── ad

---

# 第一批页面

## 登录页

LoginScene

---

## 大厅页

LobbyScene

展示：

游戏列表

用户头像

金币

排行榜入口

---

## 用户中心

UserScene

展示：

昵称

头像

金币

钻石

---

## 排行榜

RankScene

展示：

TOP100

我的排名

---

# Merge模板

创建：

templates/merge-template

实现：

拖拽

碰撞

合成

得分

结束

---

# 游戏接口

使用：

POST /api/rank/submit

上传成绩

---

GET /api/config/get

读取配置

---

POST /api/game/save

保存存档

---

# UI规范

适配：

微信小游戏

iPhone

Android

全面屏

---

# 输出成果

第一周结束：

大厅运行成功

登录成功

接口联调成功

排行榜展示成功

Merge模板运行成功

---

# 交付标准

点击运行：

进入大厅

点击水果合成

进入游戏

结束后上传成绩

查看排行榜
