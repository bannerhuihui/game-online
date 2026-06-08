# V12《微信小游戏快速开发平台 SDK 契约文档》

## 文档信息

```yaml
project: game-platform-client

sdk-version: 1.0.0
```

---

# 1. SDK目标

小游戏业务代码禁止直接调用：

```typescript
wx.login()

wx.request()

wx.showRewardedVideoAd()

wx.getStorageSync()
```

统一使用：

```typescript
Platform.xxx
```

---

# 2. SDK目录结构

```text
sdk
│
├── auth
├── network
├── wallet
├── rank
├── config
├── ad
├── game
├── storage
└── event
```

---

# 3. SDK统一入口

```typescript
export class Platform {

    static auth: AuthService;

    static wallet: WalletService;

    static rank: RankService;

    static config: ConfigService;

    static ad: AdService;

    static game: GameService;

    static storage: StorageService;

    static event: EventService;

}
```

---

# 4. 登录模块

## 登录

```typescript
Platform.auth.login()
```

返回：

```typescript
interface LoginResult {

    token: string;

    userInfo: UserInfo;

}
```

---

## 当前用户

```typescript
Platform.auth.user()
```

返回：

```typescript
interface UserInfo {

    id:number;

    nickname:string;

    avatar:string;

}
```

---

# 5. 网络模块

统一请求：

```typescript
Platform.request<T>()
```

定义：

```typescript
request<T>(
    method:string,
    url:string,
    data?:any
):Promise<T>
```

---

# 6. 钱包模块

## 获取钱包

```typescript
Platform.wallet.info()
```

返回：

```typescript
interface WalletInfo {

    gold:number;

    diamond:number;

    energy:number;

}
```

---

# 7. 排行榜模块

## 提交成绩

```typescript
Platform.rank.submit(
    gameCode,
    score
)
```

---

## 获取TOP100

```typescript
Platform.rank.top100(
    gameCode
)
```

返回：

```typescript
interface RankItem {

    rank:number;

    userId:number;

    nickname:string;

    score:number;

}
```

---

## 获取我的排名

```typescript
Platform.rank.myRank(
    gameCode
)
```

---

# 8. 配置中心

## 获取配置

```typescript
Platform.config.get(
    key
)
```

返回：

```typescript
Promise<string>
```

---

## 批量获取配置

```typescript
Platform.config.batchGet(
    keys:string[]
)
```

返回：

```typescript
Record<string,string>
```

---

# 9. 广告模块

## 激励视频

```typescript
Platform.ad.reward()
```

返回：

```typescript
Promise<boolean>
```

规则：

```text
true = 用户完整观看

false = 用户提前关闭
```

---

## Banner

```typescript
Platform.ad.showBanner()

Platform.ad.hideBanner()
```

---

# 10. 游戏模块

## 保存存档

```typescript
Platform.game.save(
    gameCode,
    saveData
)
```

---

## 加载存档

```typescript
Platform.game.load(
    gameCode
)
```

---

# 11. 本地缓存

```typescript
Platform.storage.set(
    key,
    value
)
```

```typescript
Platform.storage.get(
    key
)
```

```typescript
Platform.storage.remove(
    key
)
```

---

# 12. 事件总线

监听：

```typescript
Platform.event.on(
    eventName,
    callback
)
```

发送：

```typescript
Platform.event.emit(
    eventName,
    data
)
```

---

示例：

```typescript
Platform.event.emit(
    "wallet:update"
)
```

---

# 13. AI开发约束

前端AI：

```text
禁止直接调用 wx.*
禁止直接调用 HTTP 接口
禁止绕过 SDK
```

所有小游戏：

```text
必须通过 Platform SDK 工作
```

---

# 14. SDK版本管理

版本格式：

```text
MAJOR.MINOR.PATCH
```

例如：

```text
1.0.0
1.1.0
1.2.0
2.0.0
```

---

# 15. 契约优先级

优先级：

```text
V11 OpenAPI契约
>
V12 SDK契约
>
业务代码
```

任何业务代码：

```text
不得违反契约
```

任何契约变更：

```text
先更新文档

后更新代码
```
