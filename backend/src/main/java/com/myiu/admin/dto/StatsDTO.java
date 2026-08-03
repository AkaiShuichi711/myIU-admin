package com.myiu.admin.dto;

public record StatsDTO(
        long totalUsers,
        long activeUsers,
        long students,
        long lecturers,
        long totalCourses,
        long activeCourses,
        long openTickets,
        long activeSessions,
        long pendingForms
) {}
