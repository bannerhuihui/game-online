-- =============================================================================
-- 微信小游戏快速开发平台 - 数据库初始化脚本
-- 版本：V13 v1.0
-- MySQL：5.7+
-- 字符集：utf8mb4
-- 引擎：InnoDB
-- 说明：id 由应用层生成（推荐 MyBatis-Plus ASSIGN_ID 雪花算法），本脚本不启用 AUTO_INCREMENT
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------------------------
-- 创建数据库（按需执行，若库已存在可跳过）
-- -----------------------------------------------------------------------------
-- CREATE DATABASE IF NOT EXISTS `game_platform` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
-- USE `game_platform`;

-- =============================================================================
-- 一、用户中心
-- =============================================================================

DROP TABLE IF EXISTS `user_login_log`;
DROP TABLE IF EXISTS `user_info`;

CREATE TABLE `user_info` (
    `id`          BIGINT       NOT NULL COMMENT '用户ID（应用层生成）',
    `openid`      VARCHAR(64)  NOT NULL COMMENT '微信 openid',
    `unionid`     VARCHAR(64)  DEFAULT NULL COMMENT '微信 unionid',
    `nickname`    VARCHAR(100) DEFAULT '' COMMENT '昵称',
    `avatar`      VARCHAR(500) DEFAULT '' COMMENT '头像 URL',
    `level`       INT          NOT NULL DEFAULT 1 COMMENT '用户等级',
    `status`      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1正常 0禁用',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_openid` (`openid`),
    KEY `idx_unionid` (`unionid`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户基础信息';

CREATE TABLE `user_login_log` (
    `id`          BIGINT       NOT NULL COMMENT '日志ID',
    `user_id`     BIGINT       NOT NULL COMMENT '用户ID',
    `ip`          VARCHAR(64)  DEFAULT '' COMMENT '登录 IP',
    `device`      VARCHAR(128) DEFAULT '' COMMENT '设备信息',
    `login_time`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '登录时间',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_login_time` (`login_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户登录日志';

-- =============================================================================
-- 二、钱包中心
-- =============================================================================

DROP TABLE IF EXISTS `wallet_record`;
DROP TABLE IF EXISTS `wallet`;

CREATE TABLE `wallet` (
    `user_id` BIGINT  NOT NULL COMMENT '用户ID（主键，与 user_info 1:1）',
    `gold`    BIGINT  NOT NULL DEFAULT 0 COMMENT '金币',
    `diamond` BIGINT  NOT NULL DEFAULT 0 COMMENT '钻石',
    `energy`  INT     NOT NULL DEFAULT 100 COMMENT '体力',
    PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户资产账户';

CREATE TABLE `wallet_record` (
    `id`            BIGINT       NOT NULL COMMENT '流水ID',
    `user_id`       BIGINT       NOT NULL COMMENT '用户ID',
    `biz_type`      VARCHAR(50)  NOT NULL COMMENT '业务类型：AD_REWARD/SIGN_REWARD/TASK_REWARD/GAME_REWARD/ADMIN_REWARD/PAY_RECHARGE',
    `amount`        BIGINT       NOT NULL COMMENT '变更金额（正增负减）',
    `before_amount` BIGINT       NOT NULL COMMENT '变更前余额',
    `after_amount`  BIGINT       NOT NULL COMMENT '变更后余额',
    `remark`        VARCHAR(255) DEFAULT '' COMMENT '备注',
    `create_time`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_biz_type` (`biz_type`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资产流水';

-- =============================================================================
-- 三、游戏中心
-- =============================================================================

DROP TABLE IF EXISTS `game_save`;
DROP TABLE IF EXISTS `game_version`;
DROP TABLE IF EXISTS `game_info`;

CREATE TABLE `game_info` (
    `id`          BIGINT       NOT NULL COMMENT '游戏ID',
    `game_code`   VARCHAR(50)  NOT NULL COMMENT '游戏唯一编码',
    `game_name`   VARCHAR(100) NOT NULL COMMENT '游戏名称',
    `game_type`   VARCHAR(50)  DEFAULT '' COMMENT '游戏类型/模板',
    `version`     VARCHAR(20)  DEFAULT '1.0.0' COMMENT '当前版本号',
    `icon`        VARCHAR(500) DEFAULT '' COMMENT '图标 URL',
    `status`      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1上线 0下线',
    `sort_no`     INT          NOT NULL DEFAULT 0 COMMENT '排序（升序）',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_game_code` (`game_code`),
    KEY `idx_status_sort` (`status`, `sort_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='游戏信息';

CREATE TABLE `game_save` (
    `id`          BIGINT       NOT NULL COMMENT '存档ID',
    `user_id`     BIGINT       NOT NULL COMMENT '用户ID',
    `game_code`   VARCHAR(50)  NOT NULL COMMENT '游戏编码',
    `save_data`   JSON         DEFAULT NULL COMMENT '存档 JSON',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_game` (`user_id`, `game_code`),
    KEY `idx_game_code` (`game_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='游戏存档';

CREATE TABLE `game_version` (
    `id`           BIGINT       NOT NULL COMMENT '版本记录ID',
    `game_code`    VARCHAR(50)  NOT NULL COMMENT '游戏编码',
    `version`      VARCHAR(20)  NOT NULL COMMENT '版本号',
    `status`       TINYINT      NOT NULL DEFAULT 0 COMMENT '状态：1已发布 0待发布',
    `publish_time` DATETIME     DEFAULT NULL COMMENT '发布时间',
    `create_time`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_game_code` (`game_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='游戏版本管理';

-- =============================================================================
-- 四、排行榜（MySQL 备份，主存储为 Redis SortedSet）
-- =============================================================================

DROP TABLE IF EXISTS `rank_record`;

CREATE TABLE `rank_record` (
    `id`          BIGINT   NOT NULL COMMENT '记录ID',
    `user_id`     BIGINT   NOT NULL COMMENT '用户ID',
    `game_code`   VARCHAR(50) NOT NULL COMMENT '游戏编码',
    `score`       BIGINT   NOT NULL DEFAULT 0 COMMENT '得分',
    `rank_no`     INT      DEFAULT NULL COMMENT '排名（快照用）',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_game_score` (`game_code`, `score`),
    KEY `idx_user_game` (`user_id`, `game_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='排行榜备份记录';

-- =============================================================================
-- 五、广告中心
-- =============================================================================

DROP TABLE IF EXISTS `ad_record`;

CREATE TABLE `ad_record` (
    `id`          BIGINT       NOT NULL COMMENT '记录ID',
    `user_id`     BIGINT       NOT NULL COMMENT '用户ID',
    `ad_type`     VARCHAR(50)  NOT NULL COMMENT '广告类型：reward_video/banner/interstitial',
    `reward`      BIGINT       NOT NULL DEFAULT 0 COMMENT '奖励数值',
    `status`      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1成功 0失败',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_ad_type` (`ad_type`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='广告观看记录';

-- =============================================================================
-- 六、活动中心
-- =============================================================================

DROP TABLE IF EXISTS `activity_record`;
DROP TABLE IF EXISTS `activity_info`;

CREATE TABLE `activity_info` (
    `id`            BIGINT       NOT NULL COMMENT '活动ID',
    `activity_code` VARCHAR(50)  NOT NULL COMMENT '活动编码',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `start_time`    DATETIME     NOT NULL COMMENT '开始时间',
    `end_time`      DATETIME     NOT NULL COMMENT '结束时间',
    `status`        TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1启用 0禁用',
    `create_time`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_activity_code` (`activity_code`),
    KEY `idx_time_range` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动定义';

CREATE TABLE `activity_record` (
    `id`            BIGINT   NOT NULL COMMENT '记录ID',
    `user_id`       BIGINT   NOT NULL COMMENT '用户ID',
    `activity_code` VARCHAR(50) NOT NULL COMMENT '活动编码',
    `reward`        BIGINT   NOT NULL DEFAULT 0 COMMENT '获得奖励',
    `create_time`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '参与时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_activity` (`user_id`, `activity_code`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动参与记录';

-- =============================================================================
-- 七、配置中心
-- =============================================================================

DROP TABLE IF EXISTS `sys_config`;

CREATE TABLE `sys_config` (
    `id`           BIGINT        NOT NULL COMMENT '配置ID',
    `config_key`   VARCHAR(100)  NOT NULL COMMENT '配置键',
    `config_value` VARCHAR(2000) NOT NULL COMMENT '配置值',
    `description`  VARCHAR(255)  DEFAULT '' COMMENT '说明',
    `create_time`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置';

-- =============================================================================
-- 八、后台权限系统
-- =============================================================================

DROP TABLE IF EXISTS `sys_permission`;
DROP TABLE IF EXISTS `sys_menu`;
DROP TABLE IF EXISTS `sys_role`;
DROP TABLE IF EXISTS `sys_user`;

CREATE TABLE `sys_user` (
    `id`          BIGINT       NOT NULL COMMENT '管理员ID',
    `username`    VARCHAR(50)  NOT NULL COMMENT '登录账号',
    `password`    VARCHAR(128) NOT NULL COMMENT '密码（BCrypt 加密）',
    `nickname`    VARCHAR(100) DEFAULT '' COMMENT '昵称',
    `status`      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1正常 0禁用',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台管理员';

CREATE TABLE `sys_role` (
    `id`          BIGINT       NOT NULL COMMENT '角色ID',
    `role_code`   VARCHAR(50)  NOT NULL COMMENT '角色编码',
    `role_name`   VARCHAR(100) NOT NULL COMMENT '角色名称',
    `status`      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1正常 0禁用',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_role_code` (`role_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台角色';

CREATE TABLE `sys_menu` (
    `id`          BIGINT       NOT NULL COMMENT '菜单ID',
    `parent_id`   BIGINT       NOT NULL DEFAULT 0 COMMENT '父菜单ID，0为顶级',
    `menu_name`   VARCHAR(100) NOT NULL COMMENT '菜单名称',
    `path`        VARCHAR(200) DEFAULT '' COMMENT '路由路径',
    `icon`        VARCHAR(100) DEFAULT '' COMMENT '图标',
    `sort_no`     INT          NOT NULL DEFAULT 0 COMMENT '排序',
    `status`      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1显示 0隐藏',
    `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台菜单';

CREATE TABLE `sys_permission` (
    `id`          BIGINT   NOT NULL COMMENT '权限ID',
    `role_id`     BIGINT   NOT NULL COMMENT '角色ID',
    `menu_id`     BIGINT   NOT NULL COMMENT '菜单ID',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_role_menu` (`role_id`, `menu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色菜单权限';

-- =============================================================================
-- 九、日志系统
-- =============================================================================

DROP TABLE IF EXISTS `api_log`;
DROP TABLE IF EXISTS `operate_log`;

CREATE TABLE `operate_log` (
    `id`          BIGINT        NOT NULL COMMENT '日志ID',
    `user_id`     BIGINT        NOT NULL COMMENT '操作人（管理员ID）',
    `module`      VARCHAR(50)   DEFAULT '' COMMENT '模块',
    `action`      VARCHAR(100)  DEFAULT '' COMMENT '操作动作',
    `request`     VARCHAR(2000) DEFAULT '' COMMENT '请求摘要',
    `ip`          VARCHAR(64)   DEFAULT '' COMMENT 'IP',
    `create_time` DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台操作日志';

CREATE TABLE `api_log` (
    `id`            BIGINT        NOT NULL COMMENT '日志ID',
    `user_id`       BIGINT        DEFAULT NULL COMMENT '用户ID（可为空）',
    `api_path`      VARCHAR(200)  NOT NULL COMMENT '接口路径',
    `method`        VARCHAR(10)   NOT NULL COMMENT 'HTTP 方法',
    `request_body`  VARCHAR(2000) DEFAULT '' COMMENT '请求体摘要',
    `response_code` INT           DEFAULT NULL COMMENT '业务 code',
    `duration_ms`   INT           DEFAULT NULL COMMENT '耗时毫秒',
    `ip`            VARCHAR(64)   DEFAULT '' COMMENT 'IP',
    `create_time`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '请求时间',
    PRIMARY KEY (`id`),
    KEY `idx_api_path` (`api_path`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='接口访问日志';

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- 十、开发环境初始数据（可选）
-- =============================================================================

-- 默认游戏
INSERT INTO `game_info` (`id`, `game_code`, `game_name`, `game_type`, `version`, `icon`, `status`, `sort_no`) VALUES
(1, 'merge', '水果合成', 'merge-template', '1.0.0', '', 1, 1);

-- 默认配置
INSERT INTO `sys_config` (`id`, `config_key`, `config_value`, `description`) VALUES
(1, 'reward.video.gold',       '100',  '激励视频奖励金币'),
(2, 'reward.sign.gold',        '50',   '签到奖励金币'),
(3, 'energy.max',              '100',  '体力上限'),
(4, 'energy.recover.minutes',  '5',    '体力恢复间隔（分钟）'),
(5, 'game.merge.reward',       '10',   'Merge 游戏完成奖励金币');

-- 默认管理员（密码请在部署时修改，示例明文 password123 的 BCrypt 需应用初始化）
-- INSERT INTO `sys_user` (`id`, `username`, `password`, `nickname`) VALUES
-- (1, 'admin', '$2a$10$请替换为BCrypt哈希', '超级管理员');
