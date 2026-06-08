# V15《Git协作规范》

Version: 1.0

---

# 一、分支模型

主分支：

main

开发分支：

develop

功能分支：

feature/*

修复分支：

fix/*

---

# 二、分支说明

main

生产环境

禁止直接提交

---

develop

测试环境

所有功能合并到这里

---

feature

新功能开发

例如：

feature/user

feature/wallet

feature/rank

feature/merge-template

---

# 三、开发流程

创建：

feature/user

↓

开发

↓

提交

↓

合并develop

↓

测试

↓

发布main

---

# 四、提交规范

格式：

type(scope): description

---

示例：

feat(user): 微信登录

feat(wallet): 金币系统

feat(rank): 排行榜

fix(user): 修复Token失效

refactor(game): 重构游戏存档

docs(api): 更新接口文档

---

# 五、AI开发规则

后端AI：

只允许修改：

game-platform-server

---

前端AI：

只允许修改：

game-platform-client

---

禁止：

同时修改对方代码

---

# 六、契约优先级

优先级：

V11 OpenAPI

>

V12 SDK

>

业务代码

---

任何接口变更：

必须：

先修改V11

↓

通知前端

↓

修改代码

---

# 七、版本发布

开发版本：

0.1.0

0.2.0

0.3.0

---

测试版本：

0.9.0

---

正式版本：

1.0.0

---

# 八、发布流程

feature

↓

develop

↓

测试

↓

main

↓

Tag

↓

Release

---

# 九、Tag规范

v1.0.0

v1.1.0

v1.2.0

---

# 十、回滚机制

发现严重BUG：

main

↓

回滚Tag

↓

重新发布