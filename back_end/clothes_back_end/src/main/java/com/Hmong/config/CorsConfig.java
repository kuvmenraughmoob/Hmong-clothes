package com.Hmong.config;

//跨域配置:解决前后端分离跨域问题

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

@Configuration
public class CorsConfig {

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        // 允许所有前端域名（开发环境用，生产环境替换为具体域名）
        config.addAllowedOriginPattern("*");
        // 允许跨域请求的方法（GET/POST/PUT/DELETE等）
        config.addAllowedMethod("*");
        // 允许跨域请求的头信息
        config.addAllowedHeader("*");
        // 允许携带Cookie
        config.setAllowCredentials(true);
        // 跨域请求有效期（3600秒）
        config.setMaxAge(3600L);

        // 配置跨域路径（所有路径都允许跨域）
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return new CorsFilter(source);
    }
}