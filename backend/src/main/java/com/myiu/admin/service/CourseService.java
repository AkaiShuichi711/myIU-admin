package com.myiu.admin.service;

import com.myiu.admin.config.CacheConfig;
import com.myiu.admin.dto.CourseDTO;
import com.myiu.admin.dto.SaveCourseRequest;
import com.myiu.admin.entity.Course;
import com.myiu.admin.entity.User;
import com.myiu.admin.repository.CourseRepository;
import com.myiu.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class CourseService {

    private final CourseRepository courseRepo;
    private final UserRepository userRepo;

    public Page<CourseDTO> list(String search, Boolean active, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        String s = (search == null || search.isBlank()) ? "" : search;
        return courseRepo.search(s, active, pageable).map(this::toDTO);
    }

    @Cacheable(value = CacheConfig.CACHE_COURSE_BY_ID, key = "#id")
    public CourseDTO getById(UUID id) {
        return toDTO(courseRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found: " + id)));
    }

    public CourseDTO create(SaveCourseRequest req) {
        User creator = resolveCreator(req.getCreatorId());
        Course course = Course.builder()
                .name(req.getName())
                .code(req.getCode())
                .semester(req.getSemester())
                .description(req.getDescription())
                .coverColor(req.getCoverColor() != null ? req.getCoverColor() : "#0B2275")
                .isActive(true)
                .creator(creator)
                .build();
        return toDTO(courseRepo.save(course));
    }

    @CacheEvict(value = CacheConfig.CACHE_COURSE_BY_ID, key = "#id")
    public CourseDTO update(UUID id, SaveCourseRequest req) {
        Course course = courseRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found: " + id));
        if (req.getName() != null) course.setName(req.getName());
        if (req.getCode() != null) course.setCode(req.getCode());
        if (req.getSemester() != null) course.setSemester(req.getSemester());
        if (req.getDescription() != null) course.setDescription(req.getDescription());
        if (req.getCoverColor() != null) course.setCoverColor(req.getCoverColor());
        if (req.getCreatorId() != null) course.setCreator(resolveCreator(req.getCreatorId()));
        return toDTO(courseRepo.save(course));
    }

    @CacheEvict(value = CacheConfig.CACHE_COURSE_BY_ID, key = "#id")
    public void delete(UUID id) {
        if (!courseRepo.existsById(id)) throw new RuntimeException("Course not found: " + id);
        courseRepo.deleteById(id);
    }

    @CacheEvict(value = CacheConfig.CACHE_COURSE_BY_ID, key = "#id")
    public CourseDTO toggleActive(UUID id) {
        Course course = courseRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found: " + id));
        course.setActive(!course.isActive());
        return toDTO(courseRepo.save(course));
    }

    private User resolveCreator(UUID creatorId) {
        if (creatorId == null) throw new IllegalArgumentException("Creator (lecturer) is required");
        return userRepo.findById(creatorId)
                .orElseThrow(() -> new RuntimeException("User not found: " + creatorId));
    }

    private CourseDTO toDTO(Course c) {
        return CourseDTO.builder()
                .id(c.getId())
                .name(c.getName())
                .code(c.getCode())
                .semester(c.getSemester())
                .description(c.getDescription())
                .coverColor(c.getCoverColor())
                .isActive(c.isActive())
                .creatorId(c.getCreator().getId())
                .creatorName(c.getCreator().getName())
                .enrolledCount(courseRepo.countEnrolled(c.getId()))
                .createdAt(c.getCreatedAt())
                .build();
    }
}
