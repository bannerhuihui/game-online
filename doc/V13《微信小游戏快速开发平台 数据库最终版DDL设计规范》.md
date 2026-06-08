# V13《数据库设计规范》

Version: 1.1

> 本文档为数据库设计的现行权威版本，替代 V3 中的表结构部分。  
> **完整可执行 DDL** 见：[sql/game_platform_init.sql](./sql/game_platform_init.sql)

---

# 一、数据库原则

## 1.1 表结构规范

1. 所有表必须有主键 id
2. 所有表必须有 create_time
3. 所有表必须有 update_time
4. 禁止物理删除
5. 使用 status 标识状态
6. 所有业务表必须支持扩展

---

## 1.2 业务设计原则

### 原则1：平台化

禁止按游戏拆分用户表：

```sql
fish_user
quiz_user
tower_user
```

允许统一存储：

```sql
game_save
```

---

### 原则2：所有资产必须有流水

禁止直接修改余额：

```java
wallet.setGold(1000);
```

允许通过服务层变更并自动生成流水：

```java
walletService.addGold(
    userId,
    100,
    BizType.AD_REWARD
);
```

---

### 原则3：所有配置后台化

禁止硬编码奖励数值：

```java
private static final int REWARD = 100;
```

允许从配置中心读取：

```java
configService.getInt(
    "reward.video.gold"
);
```

---

# 二、用户中心

## user_info

用户基础信息

字段：

id
openid
unionid
nickname
avatar
level
status
create_time
update_time

---

## user_login_log

用户登录日志

字段：

id
user_id
ip
device
login_time

---

# 三、钱包中心

## wallet

用户资产

字段：

user_id
gold
diamond
energy

---

## wallet_record

资产流水

字段：

id
user_id
biz_type
amount
before_amount
after_amount
remark
create_time

---

## biz_type 业务类型枚举

`wallet_record.biz_type` 必须使用以下枚举值：

```text
AD_REWARD      广告奖励
SIGN_REWARD    签到奖励
TASK_REWARD    任务奖励
GAME_REWARD    游戏奖励
ADMIN_REWARD   后台发放
PAY_RECHARGE   支付充值
```

禁止新增未文档化的 biz_type 值。

---

# 四、游戏中心

## game_info

游戏信息

字段：

id
game_code
game_name
game_type
version
icon
status
sort_no
create_time
update_time

---

## game_save

游戏存档

字段：

id
user_id
game_code
save_data(JSON)
create_time
update_time

示例：

```json
{
  "level": 15,
  "score": 1000,
  "star": 50
}
```

---

## game_version

版本管理

字段：

id
game_code
version
status
publish_time
create_time
update_time

---

# 五、排行榜

## rank_record

字段：

id
user_id
game_code
score
rank_no
create_time

Redis为主
MySQL为备份

Redis Key 命名（详见 [V14 编码规范](./V14《微信小游戏快速开发平台%20统一编码规范》.md)）：

```text
rank:{gameCode}           排行榜 SortedSet
rank:{gameCode}:week      周榜（预留）
rank:{gameCode}:month     月榜（预留）

member: {id}              用户ID（数值）
score:  游戏得分
```

---

# 六、广告中心

## ad_record

字段：

id
user_id
ad_type
reward
status
create_time

---

# 七、活动中心

## activity_info

活动定义

字段：

id
activity_code
activity_name
start_time
end_time
status

---

## activity_record

活动参与记录

字段：

id
user_id
activity_code
reward
create_time

---

# 八、配置中心

## sys_config

字段：

id
config_key
config_value
description
create_time
update_time

---

# 九、后台权限系统

## sys_user

管理员

字段：

id
username
password
nickname
status
create_time
update_time

---

## sys_role

角色

字段：

id
role_code
role_name
status
create_time
update_time

---

## sys_menu

菜单

字段：

id
parent_id
menu_name
path
icon
sort_no
status
create_time
update_time

---

## sys_permission

权限（角色-菜单关联）

字段：

id
role_id
menu_id
create_time

---

# 十、日志系统

## operate_log

后台操作日志

字段：

id
user_id
module
action
request
ip
create_time

---

## api_log

接口日志

字段：

id
user_id
api_path
method
request_body
response_code
duration_ms
ip
create_time

---

# 十一、未来扩展

预留：

payment_order

invite_record

mail_message

achievement

task_record

---

# 十二、DDL 脚本说明

## 执行方式

```bash
mysql -u root -p game_platform < doc/sql/game_platform_init.sql
```

## 脚本内容

| 分类 | 表 |
|------|-----|
| 用户中心 | `user_info`, `user_login_log` |
| 钱包中心 | `wallet`, `wallet_record` |
| 游戏中心 | `game_info`, `game_save`, `game_version` |
| 排行榜 | `rank_record` |
| 广告/活动 | `ad_record`, `activity_info`, `activity_record` |
| 配置中心 | `sys_config` |
| 后台权限 | `sys_user`, `sys_role`, `sys_menu`, `sys_permission` |
| 日志 | `operate_log`, `api_log` |

## 约定

- 引擎：`InnoDB`，字符集：`utf8mb4`
- 主键 `id` 由应用层生成（MyBatis-Plus `ASSIGN_ID`），脚本不含 `AUTO_INCREMENT`
- `wallet.user_id` 为主键，与 `user_info.id` 一对一
- 脚本末尾含开发环境初始数据（`game_info`、`sys_config`）

## 相关文档

- [V16 微信登录对接](./V16《微信小游戏快速开发平台%20微信登录对接文档》.md)
- [V17 环境配置清单](./V17《微信小游戏快速开发平台%20环境配置清单》.md)