package com.myiu.admin.service;

import com.myiu.admin.dto.ProvisionResultDTO;
import com.myiu.admin.entity.User;
import com.myiu.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class UserProvisioningService {

    private final UserRepository userRepo;

    @Value("${provision.max-create:200}")
    private int maxCreate;

    @Value("${provision.max-delete:100}")
    private int maxDelete;

    public ProvisionResultDTO processExcel(MultipartFile file, String adminEmail) throws Exception {
        List<String> created     = new ArrayList<>();
        List<String> deactivated = new ArrayList<>();
        List<String> errors      = new ArrayList<>();

        int createAttempted = 0, createSucceeded = 0, createSkipped = 0;
        int deleteAttempted = 0, deleteSucceeded = 0, deleteSkipped = 0;
        boolean createLimitHit = false, deleteLimitHit = false;

        try (Workbook wb = new XSSFWorkbook(file.getInputStream())) {

            // ── Sheet "Create" ────────────────────────────────────────────────
            Sheet createSheet = wb.getSheet("Create");
            if (createSheet != null) {
                for (int i = 1; i <= createSheet.getLastRowNum(); i++) {
                    if (createAttempted >= maxCreate) { createLimitHit = true; break; }
                    Row row = createSheet.getRow(i);
                    if (row == null) continue;

                    String email = cell(row, 0);
                    String name  = cell(row, 1);
                    String role  = cell(row, 2);
                    if (email.isBlank()) continue;

                    createAttempted++;
                    try {
                        email = email.toLowerCase().trim();
                        Optional<User> existing = userRepo.findByEmail(email);
                        if (existing.isPresent()) {
                            User u = existing.get();
                            if (!u.isActive()) {
                                u.setActive(true);
                                u.setProvisionedBy(adminEmail);
                                u.setProvisionedAt(Instant.now());
                                userRepo.save(u);
                                createSucceeded++;
                                created.add(email + " (reactivated)");
                            } else {
                                createSkipped++;
                            }
                        } else {
                            Set<String> roles = role != null && !role.isBlank()
                                    ? Set.of(role.toLowerCase().trim())
                                    : Set.of("student");
                            String base     = email.split("@")[0].replaceAll("[^a-zA-Z0-9._-]", "");
                            String username = base;
                            int s = 1;
                            while (userRepo.existsByUsername(username)) username = base + s++;

                            User u = User.builder()
                                    .email(email)
                                    .name(name != null && !name.isBlank() ? name : username)
                                    .username(username)
                                    .roles(roles)
                                    .authProvider("microsoft")
                                    .isActive(true)
                                    .provisionedBy(adminEmail)
                                    .provisionedAt(Instant.now())
                                    .build();
                            userRepo.save(u);
                            createSucceeded++;
                            created.add(email);
                        }
                    } catch (Exception e) {
                        errors.add("Create " + email + ": " + e.getMessage());
                    }
                }
            }

            // ── Sheet "Delete" ────────────────────────────────────────────────
            Sheet deleteSheet = wb.getSheet("Delete");
            if (deleteSheet != null) {
                for (int i = 1; i <= deleteSheet.getLastRowNum(); i++) {
                    if (deleteAttempted >= maxDelete) { deleteLimitHit = true; break; }
                    Row row = deleteSheet.getRow(i);
                    if (row == null) continue;

                    String email = cell(row, 0);
                    if (email.isBlank()) continue;

                    deleteAttempted++;
                    try {
                        email = email.toLowerCase().trim();
                        Optional<User> existing = userRepo.findByEmail(email);
                        if (existing.isPresent()) {
                            User u = existing.get();
                            u.setActive(false);
                            userRepo.save(u);
                            deleteSucceeded++;
                            deactivated.add(email);
                        } else {
                            deleteSkipped++;
                        }
                    } catch (Exception e) {
                        errors.add("Delete " + email + ": " + e.getMessage());
                    }
                }
            }
        }

        return new ProvisionResultDTO(
                createAttempted, createSucceeded, createSkipped, createLimitHit,
                deleteAttempted, deleteSucceeded, deleteSkipped, deleteLimitHit,
                created, deactivated, errors
        );
    }

    private String cell(Row row, int col) {
        Cell c = row.getCell(col);
        if (c == null) return "";
        return switch (c.getCellType()) {
            case STRING  -> c.getStringCellValue().trim();
            case NUMERIC -> String.valueOf((long) c.getNumericCellValue());
            default      -> "";
        };
    }
}
