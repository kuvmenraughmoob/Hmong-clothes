package com.Hmong.util;

// Jwt工具类: 生成、解析、验证Token、获取认证信息

import com.Hmong.config.JwtConfig;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;

import jakarta.annotation.Resource;
import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtUtil {

    @Resource
    private JwtConfig jwtConfig;

    @Resource
    private UserDetailsService userDetailsService;

    // 生成JWT Token
    public String generateToken(String username) {
        // 密钥（根据配置的secret生成）
        SecretKey key = Keys.hmacShaKeyFor(jwtConfig.getSecret().getBytes());

        // 构建Token
        return Jwts.builder()
                .setSubject(username) // 存储用户名（唯一标识）
                .setIssuedAt(new Date()) // 签发时间
                .setExpiration(new Date(System.currentTimeMillis() + jwtConfig.getExpiration() * 1000)) // 过期时间
                .signWith(key, SignatureAlgorithm.HS256) // 签名算法
                .compact();
    }

    // 从Token中解析用户名
    public String getUsernameFromToken(String token) {
        Claims claims = parseClaims(token);
        return claims.getSubject();
    }

    // 验证Token有效性（是否过期、签名是否正确）
    public boolean validateToken(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (Exception e) {
            return false; // Token无效或过期
        }
    }

    // 解析Token的Claims（负载信息）
    private Claims parseClaims(String token) {
        SecretKey key = Keys.hmacShaKeyFor(jwtConfig.getSecret().getBytes());
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // 根据Token获取认证信息（供Spring Security使用）
    public Authentication getAuthentication(String token) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(getUsernameFromToken(token));
        return new UsernamePasswordAuthenticationToken(userDetails, "", userDetails.getAuthorities());
    }
}