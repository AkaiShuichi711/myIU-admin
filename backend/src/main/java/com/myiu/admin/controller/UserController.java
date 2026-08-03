package com.myiu.admin.controller;

import com.myiu.admin.dto.*;
import com.myiu.admin.service.UserProvisioningService;
import com.myiu.admin.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserProvisioningService provisioningService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<UserDTO>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(userService.list(search, active, role, page, size)));
    }

    @GetMapping("/lecturers")
    public ResponseEntity<ApiResponse<List<UserDTO>>> lecturers() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getLecturers()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserDTO>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<UserDTO>> create(@Valid @RequestBody CreateUserRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(userService.create(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UserDTO>> update(@PathVariable UUID id,
                                                       @Valid @RequestBody UpdateUserRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(userService.update(id, req)));
    }

    @PutMapping("/{id}/toggle-active")
    public ResponseEntity<ApiResponse<UserDTO>> toggleActive(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(userService.toggleActive(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        userService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/provision")
    public ResponseEntity<ApiResponse<ProvisionResultDTO>> provision(
            @RequestParam("file") MultipartFile file,
            Principal principal) throws Exception {
        String adminEmail = principal != null ? principal.getName() : "admin";
        return ResponseEntity.ok(ApiResponse.ok(provisioningService.processExcel(file, adminEmail)));
    }
}
