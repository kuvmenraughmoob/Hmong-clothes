package com.Hmong.util;

// JWT 拦截器: 拦截请求，从请求头中提取 Token 并验证，通过后将认证信息存入 Spring Security 上下文

import com.Hmong.config.JwtConfig;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.annotation.Resource;
import java.io.IOException;

// 每次请求只执行一次的拦截器
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Resource
    private JwtUtil jwtUtil;

    @Resource
    private JwtConfig jwtConfig;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // 1. 从请求头中获取Token
        String token = resolveToken(request);

        // 2. 验证Token有效性
        if (token != null && jwtUtil.validateToken(token)) {
            // 3. Token有效，获取认证信息并存入Security上下文
            Authentication authentication = jwtUtil.getAuthentication(token);
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        // 4. 继续执行后续过滤器（无论是否有Token，都放行，后续由授权规则判断是否允许访问）
        filterChain.doFilter(request, response);
    }

    // 从请求头中解析Token（格式：Authorization: Bearer xxxxxx）
    private String resolveToken(HttpServletRequest request) {
        String header = request.getHeader(jwtConfig.getHeader());
        if (header != null && header.startsWith(jwtConfig.getPrefix())) {
            // 去掉前缀"Bearer "，返回纯Token字符串
            return header.substring(jwtConfig.getPrefix().length());
        }
        return null;
    }
}