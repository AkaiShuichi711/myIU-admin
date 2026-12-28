package com.myiu.admin;

import com.myiu.admin.dto.CreateUserRequest;
import com.myiu.admin.repository.UserRepository;
import com.myiu.admin.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowableOfType;
import static org.mockito.Mockito.*;

class UserProvisioningTest {
    @Test
    void rejectsEmailAlreadyRegisteredWithDifferentCase() {
        UserRepository users = mock(UserRepository.class);
        when(users.existsByEmailIgnoreCase("student@example.edu")).thenReturn(true);
        CreateUserRequest request = new CreateUserRequest();
        request.setEmail("Student@example.edu");
        request.setName("Student");

        ResponseStatusException error = catchThrowableOfType(
                () -> new UserService(users).create(request), ResponseStatusException.class);

        assertThat(error.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        verify(users, never()).save(any());
    }
}
