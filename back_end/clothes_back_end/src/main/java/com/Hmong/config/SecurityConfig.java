package com.Hmong.config;

// Spring Security 配置类: 认证逻辑、授权规则、Token 拦截器

import com.Hmong.util.JwtAuthenticationFilter;
import com.Hmong.util.JwtAuthenticationEntryPoint;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import jakarta.annotation.Resource;

@Configuration
@EnableWebSecurity // 启用Spring Security
@EnableMethodSecurity // 启用方法级别的权限控制（@PreAuthorize注解）
public class SecurityConfig {

    @Resource
    private JwtAuthenticationFilter jwtAuthenticationFilter; // JWT拦截器

    @Resource
    private JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint; // 认证失败处理器

    // 密码加密器（BCrypt算法，安全不可逆）
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 认证管理器（处理登录认证）
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    // 是否启用权限校验
    // 目前为了支持真实的登录 / 管理员权限控制，这里默认开启
    private static final boolean SECURITY_ENABLED = true;

    // 核心安全规则配置
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // 1. 开启跨域支持（配合 CorsConfig 中的配置）
                .cors(cors -> {})
                // 2. 关闭CSRF（前后端分离项目无需CSRF保护）
                .csrf(csrf -> csrf.disable())
                // 3. 关闭Session（JWT是无状态认证，不需要Session）
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        if (SECURITY_ENABLED) {
            // 【正常模式】启用JWT + 权限控制
            http
                    // 3. 认证失败处理器（Token无效/过期时返回JSON提示）
                    .exceptionHandling(ex -> ex.authenticationEntryPoint(jwtAuthenticationEntryPoint))
                    // 4. 授权规则配置（哪些接口需要认证，哪些不需要）
                    .authorizeHttpRequests(auth -> auth
                                    // 预检请求（OPTIONS）直接放行，避免被CORS拦截
                                    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                            // 公开接口（无需登录即可访问）
                            .requestMatchers(
                                    "/auth/login",        // 登录接口
                                    "/auth/register",     // 注册接口
                                    "/clothes/public/**", // 公共图片列表（仅返回已审核通过）
                                    "/clothes/*/like",    // 图片点赞（无需登录）
                                    "/clothes/*/unlike",  // 图片取消点赞（无需登录）
                                    "/static/uploads/**"  // 图片访问（前端展示图片无需认证）
                            ).permitAll()
                            // 其他所有接口都需要认证（登录后才能访问）
                            .anyRequest().authenticated()
                    );

            // 5. 添加JWT拦截器（在用户名密码认证拦截器之前执行）
            http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        } else {
            // 【联调测试模式】关闭权限校验，所有请求直接放行
            http
                    .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        }

        return http.build();
    }
}
