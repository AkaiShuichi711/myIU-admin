package com.myiu.admin.service;

import com.myiu.admin.dto.ProvisionResultDTO;
import com.myiu.admin.entity.User;
import com.myiu.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProvisionService {

    private final UserRepository userRepo;

    public ProvisionResultDTO upload(MultipartFile file) throws IOException {
        int created = 0, reactivated = 0, deactivated = 0;
        List<String> errors = new ArrayList<>();

        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();

        try (Workbook wb = WorkbookFactory.create(file.getInputStream())) {
            Sheet createSheet = wb.getSheet("Create");
            if (createSheet != null) {
                for (int i = 1; i <= createSheet.getLastRowNum(); i++) {
                    Row row = createSheet.getRow(i);
                    if (row == null) continue;
                    String email = cellStr(row.getCell(0));
                    String name  = cellStr(row.getCell(1));
                    String role  = cellStr(row.getCell(2));
                    if (email.isBlank()) continue;

                    try {
                        Optional<User> existing = userRepo.findByEmail(email);
                        if (existing.isPresent()) {
                            User u = existing.get();
                            if (!u.isActive()) {
                                u.setActive(true);
                                u.setProvisionedBy(adminEmail);
                                u.setProvisionedAt(Instant.now());
                                userRepo.save(u);
                                reactivated++;
                            }
                        } else {
                            User u = User.builder()
                                    .name(name.isBlank() ? email.split("@")[0] : name)
                                    .username(generateUsername(email))
                                    .email(email)
                                    .authProvider("microsoft")
                                    .isActive(true)
                                    .provisionedBy(adminEmail)
                                    .provisionedAt(Instant.now())
                                    .roles(new HashSet<>(Set.of(normalizeRole(role))))
                                    .build();
                            userRepo.save(u);
                            created++;
                        }
                    } catch (Exception e) {
                        errors.add("Row " + (i + 1) + " (" + email + "): " + e.getMessage());
                    }
                }
            }

            Sheet deleteSheet = wb.getSheet("Delete");
            if (deleteSheet != null) {
                for (int i = 1; i <= deleteSheet.getLastRowNum(); i++) {
                    Row row = deleteSheet.getRow(i);
                    if (row == null) continue;
                    String email = cellStr(row.getCell(0));
                    if (email.isBlank()) continue;

                    try {
                        userRepo.findByEmail(email).ifPresentOrElse(u -> {
                            u.setActive(false);
                            userRepo.save(u);
                        }, () -> errors.add("Delete row " + (i + 1) + ": " + email + " not found"));
                        deactivated++;
                    } catch (Exception e) {
                        errors.add("Delete row " + (i + 1) + " (" + email + "): " + e.getMessage());
                    }
                }
            }
        }

        return ProvisionResultDTO.builder()
                .created(created)
                .reactivated(reactivated)
                .deactivated(deactivated)
                .errors(errors)
                .build();
    }

    private String cellStr(Cell cell) {
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING  -> cell.getStringCellValue().trim();
            case NUMERIC -> String.valueOf((long) cell.getNumericCellValue());
            default      -> "";
        };
    }

    private String normalizeRole(String raw) {
        if (raw == null || raw.isBlank()) return "student";
        return switch (raw.trim().toLowerCase()) {
            case "lecturer", "teacher", "giảng viên", "gv" -> "lecturer";
            case "admin", "administrator"                   -> "admin";
            default                                         -> "student";
        };
    }

    private String generateUsername(String email) {
        String base = email.split("@")[0].replaceAll("[^a-zA-Z0-9_]", "").toLowerCase();
        if (!userRepo.existsByUsername(base)) return base;
        int i = 1;
        while (userRepo.existsByUsername(base + i)) i++;
        return base + i;
    }
}
