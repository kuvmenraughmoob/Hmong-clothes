package com.Hmong.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ClothesUpdateDTO {
    @Size(max = 20, message = "服饰名称不能超过20个字符")
    private String name;  // 可选修改

    private String category;  // 可选修改

    private String region;  // 可选修改

    @Size(max = 100, message = "图片描述不能超过100个字符")
    private String description;  // 可选修改

    private String imageUrl;  // 可选修改

    private String device;  // 可选修改
}
