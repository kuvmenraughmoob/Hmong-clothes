package com.Hmong.repository;

// 用户数据访问层

import com.Hmong.entity.SysUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SysUserRepository extends JpaRepository<SysUser, Long> {
    // 根据用户名查询用户（Spring Security登录时需要）
    Optional<SysUser> findByUsername(String username);
}