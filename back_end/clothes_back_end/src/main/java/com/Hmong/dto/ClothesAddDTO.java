package com.Hmong.dto;

// 添加服饰入参

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ClothesAddDTO {
    @NotBlank(message = "服饰名称不能为空")
    @Size(max = 20, message = "服饰名称不能超过20个字符")
    private String name;

    @NotBlank(message = "分类不能为空")
    private String category;

    private String region;  // 可选

    @Size(max = 100, message = "图片描述不能超过100个字符")
    private String description;  // 可选

    private String device;  // 可选：上传设备

    @NotBlank(message = "图片URL不能为空")
    private String imageUrl;
}