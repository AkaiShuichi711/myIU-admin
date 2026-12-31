package com.myiu.admin;

import com.myiu.admin.config.DataInitializer;
import com.myiu.admin.entity.AdminUser;
import com.myiu.admin.repository.AdminUserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThatIllegalStateException;
import static org.mockito.Mockito.*;

class DataInitializerTest {
    @Test
    void existingAdminDoesNotRequireBootstrapCredentials() {
        AdminUserRepository repository = mock(AdminUserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(repository.count()).thenReturn(1L);
        DataInitializer initializer = initializer(repository, encoder, "", "");

        initializer.run(null);

        verify(repository, never()).save(any());
        verifyNoInteractions(encoder);
    }

    @Test
    void missingBootstrapCredentialsFailBeforeCreatingAnAdmin() {
        AdminUserRepository repository = mock(AdminUserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(repository.count()).thenReturn(0L);
        DataInitializer initializer = initializer(repository, encoder, "", "");

        assertThatIllegalStateException().isThrownBy(() -> initializer.run(null))
                .withMessageContaining("ADMIN_DEFAULT_EMAIL")
                .withMessageContaining("ADMIN_DEFAULT_PASSWORD");
        verify(repository, never()).save(any());
        verifyNoInteractions(encoder);
    }

    @Test
    void missingPasswordFailsEvenWhenEmailIsSet() {
        AdminUserRepository repository = mock(AdminUserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(repository.count()).thenReturn(0L);
        DataInitializer initializer = initializer(repository, encoder, "admin@example.invalid", "");

        assertThatIllegalStateException().isThrownBy(() -> initializer.run(null));
        verify(repository, never()).save(any());
    }

    @Test
    void createsInitialAdminWithConfiguredCredentials() {
        AdminUserRepository repository = mock(AdminUserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(repository.count()).thenReturn(0L);
        when(encoder.encode("test-password")).thenReturn("encoded");
        DataInitializer initializer = initializer(repository, encoder, "admin@example.invalid", "test-password");
        ReflectionTestUtils.setField(initializer, "defaultAdminName", "Admin");

        initializer.run(null);

        verify(repository).save(argThat((AdminUser admin) ->
                admin.getEmail().equals("admin@example.invalid")
                        && admin.getPassword().equals("encoded")));
    }

    private DataInitializer initializer(AdminUserRepository repository, PasswordEncoder encoder,
                                        String email, String password) {
        DataInitializer initializer = new DataInitializer(repository, encoder);
        ReflectionTestUtils.setField(initializer, "defaultAdminEmail", email);
        ReflectionTestUtils.setField(initializer, "defaultAdminPassword", password);
        return initializer;
    }
}
