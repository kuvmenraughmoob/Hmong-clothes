package com.Hmong.controller;

// 认证接口: 提供用户登录、注册等功能

import com.Hmong.entity.SysUser;
import com.Hmong.exception.ResultEnum;
import com.Hmong.repository.SysUserRepository;
import com.Hmong.util.JwtUtil;
import com.Hmong.util.ResultUtil;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.annotation.Resource;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Resource
    private AuthenticationManager authenticationManager;

    @Resource
    private JwtUtil jwtUtil;

    @Resource
    private SysUserRepository sysUserRepository;

    @Resource
    private PasswordEncoder passwordEncoder;

    // 登录请求体（用户名+密码）
    static class LoginDTO {
        private String username;
        private String password;

        // getter/setter（Lombok可简化，这里手动写避免依赖问题）
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    // 注册请求体（用户名+密码）
    static class RegisterDTO {
        private String username;
        private String password;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    // 修改密码请求体
    static class ChangePasswordDTO {
        private String oldPassword;
        private String newPassword;

        public String getOldPassword() { return oldPassword; }
        public void setOldPassword(String oldPassword) { this.oldPassword = oldPassword; }
        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }

    // 更新头像请求体
    static class UpdateAvatarDTO {
        private String avatarUrl;

        public String getAvatarUrl() { return avatarUrl; }
        public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    }

    /**
     * 登录接口（公开访问）
     */
    @PostMapping("/login")
    public ResponseEntity<ResultUtil<Map<String, Object>>> login(@RequestBody LoginDTO loginDTO) {
        try {
            // 1. 构建认证令牌（用户名+密码）
            UsernamePasswordAuthenticationToken authenticationToken =
                    new UsernamePasswordAuthenticationToken(loginDTO.getUsername(), loginDTO.getPassword());

            // 2. 调用AuthenticationManager进行认证（自动调用SysUserDetailsService查询用户并校验密码）
            Authentication authentication = authenticationManager.authenticate(authenticationToken);

            // 3. 认证成功，将认证信息存入Security上下文
            SecurityContextHolder.getContext().setAuthentication(authentication);

            // 4. 生成JWT Token
            SysUser user = (SysUser) authentication.getPrincipal();
            String token = jwtUtil.generateToken(user.getUsername());

            // 5. 返回Token和用户信息（前端存储Token，后续请求携带）
            Map<String, Object> data = new HashMap<>();
            data.put("token", token);
            data.put("username", user.getUsername());
            data.put("role", user.getRole());
            data.put("avatarUrl", user.getAvatarUrl());

            return ResultUtil.ok(data);
        } catch (AuthenticationException e) {
            // 用户名不存在或密码错误，避免被当成系统异常，让前端可以友好提示
            return ResultUtil.error(HttpStatus.UNAUTHORIZED, ResultEnum.USER_NOT_FOUND);
        }
    }

    /**
     * 注册接口（公开访问）
     */
    @PostMapping("/register")
    public ResponseEntity<ResultUtil<Void>> register(@RequestBody RegisterDTO registerDTO) {
        String username = registerDTO.getUsername();
        String password = registerDTO.getPassword();

        // 简单校验
        if (username == null || username.trim().isEmpty()) {
            return ResultUtil.error(HttpStatus.BAD_REQUEST, "用户名不能为空");
        }
        if (password == null || password.trim().isEmpty()) {
            return ResultUtil.error(HttpStatus.BAD_REQUEST, "密码不能为空");
        }

        // 检查用户名是否已存在
        if (sysUserRepository.findByUsername(username).isPresent()) {
            return ResultUtil.error(HttpStatus.CONFLICT, "用户名已存在");
        }

        // 创建用户，默认角色为普通用户
        SysUser user = new SysUser();
        user.setUsername(username.trim());
        user.setPassword(passwordEncoder.encode(password)); // 加密存储密码
        user.setRole("ROLE_USER");
        user.setEnabled(true);

        sysUserRepository.save(user);

        return ResultUtil.created(null);
    }

    /**
     * 修改密码（需登录）
     */
    @PostMapping("/change-password")
    public ResponseEntity<ResultUtil<Void>> changePassword(@RequestBody ChangePasswordDTO dto) {
        String oldPassword = dto.getOldPassword();
        String newPassword = dto.getNewPassword();

        if (newPassword == null || newPassword.trim().isEmpty()) {
            return ResultUtil.error(HttpStatus.BAD_REQUEST, "新密码不能为空");
        }
        if (newPassword.length() < 6) {
            return ResultUtil.error(HttpStatus.BAD_REQUEST, "新密码长度不能少于6位");
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SysUser currentUser = (SysUser) authentication.getPrincipal();

        SysUser user = sysUserRepository.findById(currentUser.getId())
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        // 校验原密码
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            return ResultUtil.error(HttpStatus.BAD_REQUEST, "原密码不正确");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        sysUserRepository.save(user);

        return ResultUtil.ok();
    }

    /**
     * 更新头像（需登录）
     */
    @PostMapping("/update-avatar")
    public ResponseEntity<ResultUtil<Void>> updateAvatar(@RequestBody UpdateAvatarDTO dto) {
        String avatarUrl = dto.getAvatarUrl();
        if (avatarUrl == null || avatarUrl.trim().isEmpty()) {
            return ResultUtil.error(HttpStatus.BAD_REQUEST, "头像地址不能为空");
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SysUser currentUser = (SysUser) authentication.getPrincipal();

        SysUser user = sysUserRepository.findById(currentUser.getId())
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        user.setAvatarUrl(avatarUrl.trim());
        sysUserRepository.save(user);

        return ResultUtil.ok();
    }
}