package com.myiu.admin.config;

import com.myiu.admin.dto.ApiResponse;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Foreign-key constraints that reference users(id) with ON DELETE NO ACTION —
    // these are the "ownership" columns (creator/lecturer/author/submitter/grader),
    // as opposed to "participation" columns which cascade or SET NULL on delete.
    private static final Map<String, String> FK_BLOCKERS = Map.of(
            "courses_creator_id_fkey", "là người tạo khóa học",
            "course_groups_lecturer_id_fkey", "là giảng viên phụ trách một nhóm lớp",
            "course_posts_author_id_fkey", "là tác giả của bài đăng trong khóa học",
            "form_submissions_submitter_id_fkey", "đã nộp đơn/form",
            "form_templates_created_by_fkey", "là người tạo mẫu đơn (form template)",
            "support_tickets_submitter_id_fkey", "đã gửi ticket hỗ trợ",
            "course_grades_graded_by_fkey", "đã chấm điểm cho sinh viên khác"
    );
    private static final Pattern CONSTRAINT_NAME = Pattern.compile("constraint \"([a-zA-Z0-9_]+)\"");

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResponse<Void>> handleDataIntegrity(DataIntegrityViolationException ex) {
        Throwable cause = ex.getMostSpecificCause();
        String rawMsg = cause != null ? cause.getMessage() : ex.getMessage();
        Matcher m = rawMsg != null ? CONSTRAINT_NAME.matcher(rawMsg) : null;
        String constraint = (m != null && m.find()) ? m.group(1) : null;
        String reason = FK_BLOCKERS.getOrDefault(constraint, "còn dữ liệu liên quan trong hệ thống");

        return ResponseEntity.status(HttpStatus.CONFLICT).body(ApiResponse.error(
                "Không thể xóa: bản ghi này " + reason +
                        " — vô hiệu hóa (deactivate) thay vì xóa, hoặc xử lý dữ liệu liên quan trước."));
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadCreds(BadCredentialsException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Invalid email or password"));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegal(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(ApiResponse.error(ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidation(MethodArgumentNotValidException ex) {
        String msg = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .findFirst().orElse("Validation error");
        return ResponseEntity.badRequest().body(ApiResponse.error(msg));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        return ResponseEntity.badRequest().body(ApiResponse.error("Invalid parameter: " + ex.getName()));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse<Void>> handleRuntime(RuntimeException ex) {
        String msg = ex.getMessage();
        if (msg != null && msg.toLowerCase().contains("not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error(msg));
        }
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error(msg != null ? msg : "Internal server error"));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGeneric(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Unexpected error: " + ex.getMessage()));
    }
}
