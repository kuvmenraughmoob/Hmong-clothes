package com.Hmong.vo;

// 服饰出参

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ClothesVO {
    private Long id;

    // 上传者ID
    private Long userId;

    // 上传者用户名
    private String uploader;

    private String name;

    private String category;

    private String region;

    private String description;

    private String imageUrl;

    private String device;

    private LocalDateTime createTime;

    // 点赞数量
    private Integer likes;

    // 新增：审核状态和审核意见
    private String status;

    private String reviewReason;
}