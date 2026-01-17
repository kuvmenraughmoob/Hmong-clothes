package com.Hmong.util;

import com.alibaba.fastjson.JSON;
import com.Hmong.util.ResultUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Component
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException authException)
            throws IOException {

        // 1. 设置响应头（JSON格式、跨域支持）
        response.setContentType("application/json;charset=UTF-8");
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);

        // 2. 返回统一错误结果（401：未授权）
        String json = JSON.toJSONString(ResultUtil.error(HttpStatus.UNAUTHORIZED, "请先登录或刷新Token").getBody());
        response.getWriter().write(json);
    }
}