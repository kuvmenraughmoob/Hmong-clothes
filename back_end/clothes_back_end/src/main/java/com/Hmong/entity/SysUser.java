package com.Hmong.entity;

// 用户实体类: 存储管理员 / 普通用户信息（数据库表sys_user）

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

@Data
@Entity
@Table(name = "sys_user") // 数据库表名：系统用户表
public class SysUser implements UserDetails { // 实现UserDetails接口，适配Spring Security

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username; // 用户名（唯一，用于登录）

    @Column(nullable = false, length = 100)
    private String password; // 加密后的密码

    @Column(nullable = false, length = 20)
    private String role; // 角色：ROLE_ADMIN（管理员）、ROLE_USER（普通用户）

    @Column(length = 255)
    private String avatarUrl; // 头像地址（可为空）

    @Column(nullable = false)
    private Boolean enabled = true; // 账号是否启用（默认启用）

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createTime;

    // ------------------------------
    // 实现UserDetails接口的方法（Spring Security需要）
    // ------------------------------

    // 获取用户权限（将role转换为Spring Security的GrantedAuthority）
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority(role));
        return authorities;
    }

    // 账号是否过期（默认true：不过期）
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    // 账号是否锁定（默认true：未锁定）
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    // 密码是否过期（默认true：不过期）
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    // 账号是否启用（对应enabled字段）
    @Override
    public boolean isEnabled() {
        return enabled;
    }
}