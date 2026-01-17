package com.Hmong;

// 启动类

import com.Hmong.entity.SysUser;
import com.Hmong.repository.SysUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class HmongClothesApplication {

    public static void main(String[] args) {
        SpringApplication.run(HmongClothesApplication.class, args);
    }

    /**
     * 初始化默认管理员账号（仅在首次启动且不存在管理员时创建）
     * 账号：admin   密码：123456
     */
    @Bean
    public CommandLineRunner initAdminUser(SysUserRepository sysUserRepository,
                                           PasswordEncoder passwordEncoder) {
        return args -> {
            // 如果已经存在用户名为 admin 的用户，则不再重复创建
            if (sysUserRepository.findByUsername("admin").isPresent()) {
                return;
            }

            SysUser admin = new SysUser();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("123456"));
            admin.setRole("ROLE_ADMIN");
            admin.setEnabled(true);

            sysUserRepository.save(admin);
            System.out.println("=== 初始化管理员账号完成，用户名：admin，密码：123456 ===");
        };
    }
}