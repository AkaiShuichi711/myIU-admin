package com.myiu.admin.security;

import com.myiu.admin.repository.AdminUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminUserDetailsService implements UserDetailsService {

    private final AdminUserRepository adminUserRepo;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return adminUserRepo.findByEmail(email)
                .map(a -> User.withUsername(a.getEmail())
                        .password(a.getPassword())
                        .authorities("ROLE_" + a.getRole())
                        .accountLocked(!a.isActive())
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("Admin not found: " + email));
    }
}
