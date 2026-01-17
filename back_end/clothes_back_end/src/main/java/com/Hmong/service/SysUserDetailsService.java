package com.Hmong.service;

// Spring Security 用于加载用户信息的核心接口（登录时根据用户名查询用户）

import com.Hmong.entity.SysUser;
import com.Hmong.exception.BusinessException;
import com.Hmong.exception.ResultEnum;
import com.Hmong.repository.SysUserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import jakarta.annotation.Resource;

@Service
public class SysUserDetailsService implements UserDetailsService {

    @Resource
    private SysUserRepository sysUserRepository;

    // 根据用户名加载用户信息（Spring Security自动调用）
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // 查询用户（不存在则抛异常）
        SysUser user = sysUserRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException(ResultEnum.USER_NOT_FOUND));

        // 返回用户信息（Spring Security会自动校验密码）
        return user;
    }
}



