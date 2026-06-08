# V11《微信小游戏快速开发平台 OpenAPI 契约文档》

## 文档信息

```yaml
project: game-platform

version: 1.0.0

api-prefix: /api

protocol: https

content-type: application/json

charset: utf-8

naming-convention: 见 V14《统一编码规范》§〇 分层命名对照；API JSON 字段使用 camelCase
```

---

# 1. 总体原则

本项目采用：

```text
Contract First
```

开发模式。

规则：

```text
先定义接口契约

再开发代码
```

禁止：

```text
先写代码

后补接口
```

---

# 2. 统一返回格式

所有接口必须返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {}
}
```

---

## 成功返回

```json
{
  "code": 0,
  "msg": "success",
  "data": {}
}
```

---

## 失败返回

```json
{
  "code": 5000,
  "msg": "system error",
  "data": null
}
```

---

# 3. 错误码规范

| Code | Description    |
| ---- | -------------- |
| 0    | Success        |
| 1000 | Token Expired  |
| 1001 | Not Login      |
| 2000 | Param Error    |
| 3000 | No Permission  |
| 4000 | Business Error |
| 5000 | System Error   |

---

# 4. Token 规范（Sa-Token）

本项目统一使用 **Sa-Token** 作为认证框架，不使用 JWT。

登录成功返回：

```json
{
  "token": "sa_token_value"
}
```

后续请求 Header：

```http
Authorization: Bearer sa_token_value
```

Sa-Token 配置要点：

```text
Token 名称：Authorization（Bearer 模式）
Token 有效期：由后台配置（建议 7 天，支持 refresh）
Token 存储：Redis
登录态校验：Sa-Token 拦截器统一处理
```

错误码对应：

| Code | Description    |
| ---- | -------------- |
| 1000 | Token Expired  |
| 1001 | Not Login      |

---

# 5. 用户模块

## POST /api/user/login

### Request

```json
{
  "code": "wx_login_code"
}
```

### Response

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "token": "sa_token_value",
    "userInfo": {
      "id": 1,
      "nickname": "Tom",
      "avatar": "avatar.png"
    }
  }
}
```

---

## GET /api/user/info

### Response

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "id": 1,
    "nickname": "Tom",
    "avatar": "avatar.png",
    "gold": 1000,
    "diamond": 50,
    "energy": 100
  }
}
```

---

# 6. 钱包模块

## GET /api/wallet/info

### Response

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "gold": 1000,
    "diamond": 50,
    "energy": 100
  }
}
```

---

## GET /api/wallet/record

### Query

```http
?page=1&pageSize=20
```

### Response

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "total": 100,
    "records": []
  }
}
```

---

# 7. 排行榜模块

## POST /api/rank/submit

### Request

```json
{
  "gameCode": "merge",
  "score": 1000
}
```

### Response

```json
{
  "code": 0,
  "msg": "success"
}
```

---

## GET /api/rank/top100

### Query

```http
?gameCode=merge
```

### Response

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {
      "rank": 1,
      "userId": 1,
      "nickname": "Tom",
      "score": 9999
    }
  ]
}
```

---

## GET /api/rank/myRank

### Query

```http
?gameCode=merge
```

### Response

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "rank": 10,
    "score": 888
  }
}
```

---

# 8. 配置中心

## GET /api/config/get

### Query

```http
?key=reward.video.gold
```

### Response

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "key": "reward.video.gold",
    "value": "100"
  }
}
```

---

# 9. 游戏模块

## GET /api/game/list

### Response

```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {
      "gameCode": "merge",
      "gameName": "水果合成",
      "icon": "merge.png"
    }
  ]
}
```

---

## POST /api/game/save

### Request

```json
{
  "gameCode": "merge",
  "saveData": {
    "level": 10,
    "score": 1000
  }
}
```

### Response

```json
{
  "code": 0,
  "msg": "success"
}
```

---

# 10. 分页规范

统一请求：

```json
{
  "page": 1,
  "pageSize": 20
}
```

统一返回：

```json
{
  "total": 100,
  "records": []
}
```

---

# 11. Header 规范

```http
Authorization: Bearer {sa_token_value}

X-App-Version: 1.0.0

Content-Type: application/json
```

`Authorization` 头传递 Sa-Token 登录态，格式为 Bearer Token。

---

# 12. 防作弊规范

所有奖励（金币、钻石、体力、积分）必须后台发放。

禁止前端直接修改资产：

```typescript
gold += 100
```

前端只提交行为事件：

```json
{
  "action": "finish"
}
```

后台验证行为合法性后，通过 `WalletService` 发放奖励并写入流水。

---

# 13. 接口路径变更说明

V3 中 `GET /api/game/config` 已废弃，统一使用：

```http
GET /api/config/get?key=reward.video.gold
```

---

# 14. AI开发约束

后端AI：

```text
禁止私自修改接口字段
禁止私自新增返回结构
禁止私自删除字段
```

前端AI：

```text
禁止假设接口返回内容
禁止绕过SDK直接请求接口
```

所有接口变更：

```text
必须先修改本文件

再修改代码
```
