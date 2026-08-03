package com.myiu.admin.controller;

import com.myiu.admin.dto.ApiResponse;
import com.myiu.admin.dto.StatsDTO;
import com.myiu.admin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatsController {

    private final UserRepository userRepo;
    private final CourseRepository courseRepo;
    private final SupportTicketRepository ticketRepo;
    private final LoginSessionRepository sessionRepo;
    private final FormSubmissionRepository formRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<StatsDTO>> stats() {
        return ResponseEntity.ok(ApiResponse.ok(new StatsDTO(
                userRepo.count(),
                userRepo.countByIsActive(true),
                userRepo.countByRole("student"),
                userRepo.countByRole("lecturer"),
                courseRepo.count(),
                courseRepo.countByIsActive(true),
                ticketRepo.countByStatus("open"),
                sessionRepo.countByRevokedFalse(),
                formRepo.countByStatus("pending")
        )));
    }
}
