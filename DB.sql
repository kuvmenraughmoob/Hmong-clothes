-- 数据库表结构：与 JPA 实体 (SysUser, HmongClothes) 对应
-- 目标数据库：MySQL 8+
-- 字符集统一使用 utf8mb4

-- 系统用户表
CREATE TABLE IF NOT EXISTS `sys_user` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `username` VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名，唯一',
    `password` VARCHAR(100) NOT NULL COMMENT 'BCrypt 加密密码',
    `role` VARCHAR(20) NOT NULL COMMENT '角色：ROLE_ADMIN / ROLE_USER',
    `avatar_url` VARCHAR(255) DEFAULT NULL COMMENT '头像地址',
    `enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_sys_user_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户表';

-- 服饰图片表
CREATE TABLE IF NOT EXISTS `clothes` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
    `name` VARCHAR(100) NOT NULL COMMENT '服饰名称',
    `category` VARCHAR(50) NOT NULL COMMENT '分类：女装/男装/头饰/银饰等',
    `region` VARCHAR(50) DEFAULT NULL COMMENT '所属支系/地区',
    `device` VARCHAR(20) DEFAULT NULL COMMENT '上传设备：pc/mobile',
    `description` TEXT COMMENT '描述',
    `image_url` VARCHAR(255) NOT NULL COMMENT '图片访问路径',
    `likes` INT NOT NULL DEFAULT 0 COMMENT '点赞数',
    `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `user_id` BIGINT NOT NULL COMMENT '上传用户ID',
    `status` VARCHAR(20) NOT NULL COMMENT '审核状态：PENDING/APPROVED/REJECTED',
    `review_reason` VARCHAR(255) DEFAULT NULL COMMENT '驳回原因',
    PRIMARY KEY (`id`),
    KEY `idx_clothes_user_id` (`user_id`),
    KEY `idx_clothes_status` (`status`),
    KEY `idx_clothes_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='服饰图片表';

