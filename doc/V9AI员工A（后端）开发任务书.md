# AI员工A（后端）开发任务书

项目名称：

微信小游戏快速开发平台（Server）

技术栈：

Java 8
Spring Boot 2.7.x
MyBatis Plus
MySQL 5.7
Redis 7
火山引擎 TOS
Sa-Token
Maven

相关文档：

- [V13 DDL](./sql/game_platform_init.sql) / [V13 设计规范](./V13《微信小游戏快速开发平台%20数据库最终版DDL设计规范》.md)
- [V16 微信登录对接](./V16《微信小游戏快速开发平台%20微信登录对接文档》.md)
- [V17 环境配置清单](./V17《微信小游戏快速开发平台%20环境配置清单》.md)

---

# 第一阶段目标

完成：

用户系统
钱包系统
配置中心
排行榜系统

提供标准REST接口。

---

# 工程结构

game-platform-server

├── platform-boot
├── platform-common
├── platform-framework
├── platform-user
├── platform-wallet
├── platform-game
├── platform-rank
├── platform-config

---

# 第一批数据库

创建：

user_info

wallet

wallet_record

game_info

game_save

sys_config

---

# 第一批接口

## 用户模块

POST /api/user/login

GET /api/user/info

POST /api/user/update

---

## 钱包模块

GET /api/wallet/info

GET /api/wallet/record

POST /api/wallet/add

POST /api/wallet/deduct

---

## 配置模块

GET /api/config/get

POST /api/config/save

GET /api/config/list

---

## 排行榜模块

POST /api/rank/submit

GET /api/rank/top100

GET /api/rank/myRank

---

# 接口规范

统一返回：

{
"code":0,
"msg":"success",
"data":{}
}

---

# Token 规范（Sa-Token）

本项目统一使用 **Sa-Token**，不使用 JWT。

登录成功返回：

```json
{
  "token": "sa_token_value"
}
```

后续接口 Header：

```http
Authorization: Bearer sa_token_value
```

Token 存储于 Redis，由 Sa-Token 统一管理。

---

# Redis规范

user:{id}

wallet:{id}

rank:{gameCode}

config:{key}

---

# 排行榜实现

Redis SortedSet

key:

rank:merge

member:

{id}（用户ID，数值型）

score:

游戏得分

---

# 钱包规范

禁止直接修改余额。

必须：

WalletService

addGold()

deductGold()

自动生成流水。

---

# 输出成果

第一周结束：

SpringBoot启动成功

数据库连接成功

Redis连接成功

用户模块完成

钱包模块完成

Swagger完成

---

# 交付标准

启动命令：

mvn spring-boot:run

即可运行。

提供：

OpenAPI接口文档

SQL脚本

README
