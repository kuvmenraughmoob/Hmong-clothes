package com.Hmong.config;

// 静态资源映射配置：将本地上传目录映射到 /static/uploads/** 访问路径

import com.Hmong.config.StorageConfig;
import jakarta.annotation.Resource;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcStaticConfig implements WebMvcConfigurer {

    @Resource
    private StorageConfig storageConfig;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 本地文件系统路径（确保是绝对路径）
        String basePath = storageConfig.getBasePath();
        if (!basePath.endsWith("/") && !basePath.endsWith("\\")) {
            basePath = basePath + "/";
        }
        String location = "file:" + new java.io.File(basePath).getAbsolutePath() + "/";

        // 将 /static/uploads/** 映射到本地上传目录
        registry.addResourceHandler("/static/uploads/**")
                .addResourceLocations(location);
    }
}


