package com.myiu.admin.config;

import com.myiu.admin.entity.AdminUser;
import com.myiu.admin.repository.AdminUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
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

    @Value("${admin.default.email:admin@iu.edu.vn}")
    private String defaultAdminEmail;

    @Value("${admin.default.password:Admin@123}")
    private String defaultAdminPassword;

    @Value("${admin.default.name:Admin}")
    private String defaultAdminName;

    @Override
    public void run(ApplicationArguments args) {
        if (adminUserRepo.count() == 0) {
            AdminUser admin = AdminUser.builder()
                    .name(defaultAdminName)
                    .email(defaultAdminEmail)
                    .password(passwordEncoder.encode(defaultAdminPassword))
                    .role("ADMIN")
                    .isActive(true)
                    .build();
            adminUserRepo.save(admin);
            log.warn("Default admin account created — email: {}  (change the password immediately)", defaultAdminEmail);
        }
    }
}
