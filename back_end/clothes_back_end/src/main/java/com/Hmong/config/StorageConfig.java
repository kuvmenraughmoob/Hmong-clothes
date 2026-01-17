package com.Hmong.config;

// 存储配置:读取 application.yml 中的上传配置

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Data
@Component
@ConfigurationProperties(prefix = "upload")
public class StorageConfig {
    // 图片存储根路径
    private String basePath;
    // 允许的图片格式（逗号分隔）
    private String allowTypes;
    // 图片访问基础路径
    private String accessPath;

    // 转换allowTypes为List（方便校验）
    public List<String> getAllowTypeList() {
        return Arrays.asList(allowTypes.split(","));
    }
}
