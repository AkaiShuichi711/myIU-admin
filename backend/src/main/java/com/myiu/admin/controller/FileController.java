package com.myiu.admin.controller;

import com.myiu.admin.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    @Value("${app.storage.upload-dir:./uploads}")
    private String storageDir;

    @Value("${app.storage.base-url:http://localhost:8081}")
    private String baseUrl;

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Map<String, String>>> upload(
            @RequestParam("file") MultipartFile file) throws IOException {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("File is empty"));
        }

        Path dir = Paths.get(storageDir);
        if (!Files.exists(dir)) Files.createDirectories(dir);

        String original = file.getOriginalFilename();
        String ext = "";
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf("."));
        }
        String storedName = UUID.randomUUID() + ext;
        Path dest = dir.resolve(storedName);
        Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);

        // URL trỏ về portal backend (/api/storage/files/) để frontend portal có thể serve trực tiếp.
        // Yêu cầu cả hai backend dùng chung UPLOAD_DIR (ví dụ: Docker shared volume).
        String url = baseUrl + "/api/storage/files/" + storedName;
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "url", url,
                "fileName", original != null ? original : storedName
        )));
    }

    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> serve(@PathVariable String filename) throws Exception {
        Path base = Paths.get(storageDir).toAbsolutePath().normalize();
        Path filePath = base.resolve(filename).normalize();
        // Prevent path traversal
        if (!filePath.startsWith(base)) {
            return ResponseEntity.badRequest().build();
        }
        Resource resource = new UrlResource(filePath.toUri());
        if (!resource.exists() || !resource.isReadable()) {
            return ResponseEntity.notFound().build();
        }
        String contentType = Files.probeContentType(filePath);
        return ResponseEntity.ok()
                .contentType(contentType != null
                        ? MediaType.parseMediaType(contentType)
                        : MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + (resource.getFilename() != null ? resource.getFilename() : filename) + "\"")
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=31536000")
                .header("Access-Control-Allow-Origin", "*")
                .body(resource);
    }
}
