package com.Hmong.config;

//  JWT 配置类: 存储 JWT 密钥、过期时间等配置（建议生产环境用环境变量注入，避免硬编码）

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "jwt") // 读取application.yml中jwt前缀的配置
public class JwtConfig {
    // JWT密钥（生产环境需复杂密钥，可通过openssl生成）
    private String secret = "hmong-clothes-secret-key-2025（替换为复杂字符串）";
    // Token过期时间：2小时（单位：秒）
    private long expiration = 7200;
    // Token请求头名称（前端携带Token时用此Key）
    private String header = "Authorization";
    // Token前缀（前端携带格式：Bearer xxxxxx）
    private String prefix = "Bearer ";
}