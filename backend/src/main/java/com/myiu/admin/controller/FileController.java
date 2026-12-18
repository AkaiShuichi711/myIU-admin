package com.myiu.admin.controller;

import com.myiu.admin.dto.ApiResponse;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    @Value("${app.storage.upload-dir:./uploads}")
    private String storageDir;

    @Value("${app.storage.base-url:http://localhost:8081}")
    private String baseUrl;

    @Value("${app.storage.provider:local}")
    private String storageProvider;

    @Value("${app.storage.s3.bucket:}")
    private String s3Bucket;

    private final ObjectProvider<S3Client> s3ClientProvider;
    private static final Pattern SAFE_EXTENSION = Pattern.compile("\\.[A-Za-z0-9]{1,10}");

    @PostConstruct
    void validateStorageConfiguration() {
        if (isS3Enabled()) {
            s3Bucket();
            s3Client();
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Map<String, String>>> upload(
            @RequestParam("file") MultipartFile file) throws IOException {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("File is empty"));
        }

        String original = file.getOriginalFilename();
        String storedName = UUID.randomUUID() + safeExtension(original);
        if (isS3Enabled()) {
            PutObjectRequest.Builder request = PutObjectRequest.builder()
                    .bucket(s3Bucket())
                    .key(storedName);
            if (file.getContentType() != null) {
                request.contentType(file.getContentType());
            }
            try (InputStream input = file.getInputStream()) {
                s3Client().putObject(request.build(), RequestBody.fromInputStream(input, file.getSize()));
            }
        } else {
            Path dir = Paths.get(storageDir);
            Files.createDirectories(dir);
            try (InputStream input = file.getInputStream()) {
                Files.copy(input, dir.resolve(storedName), StandardCopyOption.REPLACE_EXISTING);
            }
        }

        // Local deployments still need a shared upload directory; hosted deployments use shared object storage.
        String url = baseUrl + "/api/storage/files/" + storedName;
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "url", url,
                "fileName", original != null ? original : storedName
        )));
    }

    @GetMapping("/{filename:.+}")
    public ResponseEntity<StreamingResponseBody> serve(@PathVariable String filename) throws Exception {
        if (!isSafeStoredName(filename)) {
            return ResponseEntity.badRequest().build();
        }

        InputStream input;
        if (isS3Enabled()) {
            try {
                ResponseInputStream<GetObjectResponse> object = s3Client().getObject(GetObjectRequest.builder()
                        .bucket(s3Bucket())
                        .key(filename)
                        .build());
                input = object;
            } catch (S3Exception e) {
                if (e.statusCode() == 404) {
                    return ResponseEntity.notFound().build();
                }
                throw e;
            }
        } else {
            Path base = Paths.get(storageDir).toAbsolutePath().normalize();
            Path filePath = base.resolve(filename).normalize();
            if (!filePath.startsWith(base) || !Files.isRegularFile(filePath) || !Files.isReadable(filePath)) {
                return ResponseEntity.notFound().build();
            }
            input = Files.newInputStream(filePath);
        }

        boolean inlineImage = isSafeInlineImage(filename);
        MediaType contentType = inlineImage
                ? imageMediaType(filename)
                : MediaType.APPLICATION_OCTET_STREAM;
        StreamingResponseBody body = output -> {
            try (InputStream stream = input) {
                stream.transferTo(output);
            }
        };
        return ResponseEntity.ok()
                .contentType(contentType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        (inlineImage ? "inline" : "attachment") + "; filename=\"" + filename + "\"")
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=31536000")
                .header("X-Content-Type-Options", "nosniff")
                .header("Access-Control-Allow-Origin", "*")
                .body(body);
    }

    private boolean isS3Enabled() {
        if ("s3".equalsIgnoreCase(storageProvider)) {
            return true;
        }
        if (!"local".equalsIgnoreCase(storageProvider)) {
            throw new IllegalStateException("Unsupported storage provider: " + storageProvider
                    + " (supported: local, s3)");
        }
        return false;
    }

    private S3Client s3Client() {
        return s3ClientProvider.getIfAvailable(() -> {
            throw new IllegalStateException("S3-compatible storage is enabled but not configured");
        });
    }

    private String s3Bucket() {
        if (s3Bucket.isBlank()) {
            throw new IllegalStateException("S3_BUCKET must be set when STORAGE_PROVIDER=s3");
        }
        return s3Bucket;
    }

    private static String safeExtension(String originalName) {
        if (originalName == null) {
            return "";
        }
        int dot = originalName.lastIndexOf('.');
        if (dot < 0) {
            return "";
        }
        String extension = originalName.substring(dot);
        return SAFE_EXTENSION.matcher(extension).matches() ? extension : "";
    }

    private static boolean isSafeStoredName(String storedName) {
        return storedName != null
                && storedName.matches("[A-Za-z0-9][A-Za-z0-9._-]*")
                && !storedName.contains("..");
    }

    private static boolean isSafeInlineImage(String filename) {
        String lower = filename.toLowerCase(java.util.Locale.ROOT);
        return lower.endsWith(".png") || lower.endsWith(".jpg") || lower.endsWith(".jpeg")
                || lower.endsWith(".gif") || lower.endsWith(".webp") || lower.endsWith(".avif")
                || lower.endsWith(".bmp") || lower.endsWith(".ico");
    }

    private static MediaType imageMediaType(String filename) {
        String lower = filename.toLowerCase(java.util.Locale.ROOT);
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return MediaType.IMAGE_JPEG;
        if (lower.endsWith(".gif")) return MediaType.IMAGE_GIF;
        if (lower.endsWith(".webp")) return MediaType.parseMediaType("image/webp");
        if (lower.endsWith(".avif")) return MediaType.parseMediaType("image/avif");
        if (lower.endsWith(".bmp")) return MediaType.parseMediaType("image/bmp");
        if (lower.endsWith(".ico")) return MediaType.parseMediaType("image/x-icon");
        return MediaType.IMAGE_PNG;
    }
}
