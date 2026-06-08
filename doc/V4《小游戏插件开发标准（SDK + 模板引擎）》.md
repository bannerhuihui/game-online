# 小游戏插件开发标准（SDK + 模板引擎）V4

## 文档目标

规范所有小游戏开发方式。

任何小游戏必须：

* 遵循统一生命周期
* 使用统一SDK
* 使用统一配置
* 使用统一数据存储

---

# 一、插件目录结构

```text
games

├── merge
│   ├── assets
│   ├── config
│   ├── scene
│   ├── scripts
│   └── manifest.json
│
├── quiz
│
└── tower
```

---

# 二、插件配置文件

manifest.json

```json
{
  "gameCode":"merge",

  "version":"1.0.0",

  "author":"platform",

  "template":"merge-template"
}
```

---

# 三、生命周期规范

所有游戏实现：

```typescript
interface IGame {

    init();

    load();

    start();

    pause();

    resume();

    finish();

    save();

    destroy();
}
```

---

# 四、统一SDK

## 登录

```typescript
Platform.login()
```

---

## 用户

```typescript
Platform.user.info()
```

---

## 钱包

```typescript
Platform.wallet.gold()
```

---

## 广告

```typescript
Platform.ad.reward()
```

---

## 支付

```typescript
Platform.pay.create()
```

---

## 排行榜

```typescript
Platform.rank.submit()
```

---

## 配置

```typescript
Platform.config.get()
```

---

# 五、模板体系

## Template-Merge

适用于：

```text
水果合成
汽车合成
宠物合成
```

---

配置：

```json
{
  "mergeLevel":10,
  "reward":100
}
```

---

## Template-Quiz

适用于：

```text
百科答题
历史答题
英语答题
```

---

配置：

```json
{
  "questionCount":20,
  "reward":100
}
```

---

## Template-Find

适用于：

```text
找茬
找不同
找物品
```

---

## Template-Run

适用于：

```text
跑酷
跳跃
障碍挑战
```

---

# 六、模板引擎思想

未来开发新游戏：

```text
需求：
水果合成
```

实际：

```text
选择 Merge 模板
更换素材
调整配置
上线
```

---

需求：

```text
英语答题
```

实际：

```text
选择 Quiz 模板
导入题库
上线
```

---

# 七、配置驱动开发

所有参数：

```text
奖励
关卡
次数
体力
难度
```

禁止写死。

统一：

```json
{
  "reward":100,
  "life":3,
  "maxLevel":100
}
```

后台动态下发。

---

# 八、未来演进

V1：

```text
3个模板
```

---

V2：

```text
10个模板
```

---

V3：

```text
20个模板
```

---

最终形成：

```text
小游戏快速开发平台
       │
       ▼
模板库
       │
       ▼
配置中心
       │
       ▼
运营后台
       │
       ▼
自动生成小游戏
```

最终目标：

```text
客户提出创意
       │
       ▼
选择模板
       │
       ▼
配置素材
       │
       ▼
上线

耗时：

1天以内
```
