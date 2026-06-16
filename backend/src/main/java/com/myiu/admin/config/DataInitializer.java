package com.myiu.admin.config;

import com.myiu.admin.entity.AdminUser;
import com.myiu.admin.repository.AdminUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final AdminUserRepository adminUserRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        if (adminUserRepo.count() == 0) {
            AdminUser admin = AdminUser.builder()
                    .name("Admin")
                    .email("admin@iu.edu.vn")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role("ADMIN")
                    .isActive(true)
                    .build();
            adminUserRepo.save(admin);
            log.info("Default admin created — email: admin@iu.edu.vn  password: Admin@123");
        }
    }
}
