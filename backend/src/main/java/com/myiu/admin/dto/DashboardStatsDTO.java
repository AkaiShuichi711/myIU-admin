package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class DashboardStatsDTO {
    private long totalUsers;
    private long totalStudents;
    private long totalLecturers;
    private long totalCourses;
    private long totalPosts;
    private List<UserDTO> recentUsers;
    private List<PostSummaryDTO> recentPosts;
}
