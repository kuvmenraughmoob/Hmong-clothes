package com.Hmong.entity;

// 数据库实体: 对应 MySQL 的clothes表

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "clothes")  // 数据库表名
public class HmongClothes {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // 自增主键
    private Long id;  // 唯一ID

    @Column(nullable = false, length = 100)  // 非空，长度100
    private String name;  // 服饰名称（如：苗族百褶裙）

    @Column(nullable = false, length = 50)
    private String category;  // 分类（如：女装、男装、头饰、银饰）

    @Column(length = 50)
    private String region;  // 所属支系/地区（如：黔东南苗族）

    @Column(length = 20)
    private String device;  // 上传设备：pc / mobile 等

    @Column(columnDefinition = "TEXT")  // 长文本类型
    private String description;  // 详细描述（材质、工艺、寓意）

    @Column(nullable = false, length = 255)
    private String imageUrl;  // 图片访问路径

    // 点赞数量（默认0）
    @Column(nullable = false, columnDefinition = "INT DEFAULT 0")
    private Integer likes;

    @CreationTimestamp  // 自动填充创建时间
    @Column(updatable = false)  // 不允许修改
    private LocalDateTime createTime;  // 创建时间

    // 新增：关联上传用户（普通用户仅能操作自己的资源）
    @Column(nullable = false)
    private Long userId;

    // 新增：审核状态（PENDING=待审核，APPROVED=已通过，REJECTED=未通过）
    @Column(nullable = false, length = 20)
    private String status;

    // 新增：审核意见/驳回原因（仅在REJECTED时有值）
    @Column(length = 255)
    private String reviewReason;
}