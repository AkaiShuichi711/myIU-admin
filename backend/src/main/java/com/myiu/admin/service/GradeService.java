package com.myiu.admin.service;

import com.myiu.admin.dto.CourseGradeDTO;
import com.myiu.admin.dto.UpsertGradeRequest;
import com.myiu.admin.entity.Course;
import com.myiu.admin.entity.CourseGrade;
import com.myiu.admin.repository.CourseGradeRepository;
import com.myiu.admin.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class GradeService {

    private final CourseGradeRepository gradeRepo;
    private final CourseRepository courseRepo;

    public Page<CourseGradeDTO> list(UUID courseId, String search, int page, int size) {
        String s = (search == null || search.isBlank()) ? "" : search;
        Page<CourseGrade> grades = gradeRepo.search(courseId, s, PageRequest.of(page, size));

        Set<UUID> courseIds = grades.getContent().stream()
                .map(CourseGrade::getCourseId)
                .collect(Collectors.toSet());
        Map<UUID, String> nameMap = courseRepo.findAllById(courseIds).stream()
                .collect(Collectors.toMap(Course::getId, Course::getName));

        return grades.map(g -> toDTO(g, nameMap.get(g.getCourseId())));
    }

    public CourseGradeDTO upsert(UpsertGradeRequest req) {
        CourseGrade grade = gradeRepo.findByCourseIdAndStudentId(req.getCourseId(), req.getStudentId())
                .orElse(CourseGrade.builder()
                        .courseId(req.getCourseId())
                        .studentId(req.getStudentId())
                        .build());
        applyFields(grade, req);
        CourseGrade saved = gradeRepo.save(grade);
        String courseName = courseRepo.findById(req.getCourseId()).map(Course::getName).orElse(null);
        return toDTO(saved, courseName);
    }

    public CourseGradeDTO update(UUID id, UpsertGradeRequest req) {
        CourseGrade grade = gradeRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Grade not found: " + id));
        applyFields(grade, req);
        CourseGrade saved = gradeRepo.save(grade);
        String courseName = courseRepo.findById(saved.getCourseId()).map(Course::getName).orElse(null);
        return toDTO(saved, courseName);
    }

    public void delete(UUID id) {
        gradeRepo.deleteById(id);
    }

    private void applyFields(CourseGrade g, UpsertGradeRequest req) {
        if (req.getStudentName() != null) g.setStudentName(req.getStudentName());
        if (req.getQuiz()     != null) g.setQuiz(BigDecimal.valueOf(req.getQuiz()));
        if (req.getExercise() != null) g.setExercise(BigDecimal.valueOf(req.getExercise()));
        if (req.getLab()      != null) g.setLab(BigDecimal.valueOf(req.getLab()));
        if (req.getMidterm()  != null) g.setMidterm(BigDecimal.valueOf(req.getMidterm()));
        if (req.getProject()  != null) g.setProject(BigDecimal.valueOf(req.getProject()));
        if (req.getFinalScore() != null) g.setFinalScore(BigDecimal.valueOf(req.getFinalScore()));
    }

    private CourseGradeDTO toDTO(CourseGrade g, String courseName) {
        return CourseGradeDTO.builder()
                .id(g.getId())
                .courseId(g.getCourseId())
                .courseName(courseName)
                .studentId(g.getStudentId())
                .studentName(g.getStudentName())
                .quiz(g.getQuiz())
                .exercise(g.getExercise())
                .lab(g.getLab())
                .midterm(g.getMidterm())
                .project(g.getProject())
                .finalScore(g.getFinalScore())
                .updatedAt(g.getUpdatedAt())
                .build();
    }
}
