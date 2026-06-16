package com.myiu.admin.service;

import com.myiu.admin.dto.DashboardStatsDTO;
import com.myiu.admin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepo;
    private final CourseRepository courseRepo;
    private final PostRepository postRepo;
    private final UserService userService;
    private final PostService postService;

    public DashboardStatsDTO getStats() {
        long totalUsers    = userRepo.count();
        long totalStudents = userRepo.countByRole("student");
        long totalLecturers = userRepo.countByRole("lecturer");
        long totalCourses  = courseRepo.count();
        long totalPosts    = postRepo.count();

        return DashboardStatsDTO.builder()
                .totalUsers(totalUsers)
                .totalStudents(totalStudents)
                .totalLecturers(totalLecturers)
                .totalCourses(totalCourses)
                .totalPosts(totalPosts)
                .recentUsers(userRepo.findRecent(PageRequest.of(0, 5))
                        .stream().map(userService::toDTO).toList())
                .recentPosts(postService.getRecent(5))
                .build();
    }
}
