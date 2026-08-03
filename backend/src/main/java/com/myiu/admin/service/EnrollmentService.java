package com.myiu.admin.service;

import com.myiu.admin.dto.*;
import com.myiu.admin.entity.Course;
import com.myiu.admin.entity.CourseGroup;
import com.myiu.admin.entity.GroupMember;
import com.myiu.admin.repository.CourseGroupRepository;
import com.myiu.admin.repository.CourseRepository;
import com.myiu.admin.repository.GroupMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class EnrollmentService {

    private final CourseGroupRepository groupRepo;
    private final GroupMemberRepository memberRepo;
    private final CourseRepository courseRepo;

    // ── Groups ────────────────────────────────────────────────────────────────

    public Page<CourseGroupDTO> listGroups(UUID courseId, String search, int page, int size) {
        String s = (search == null || search.isBlank()) ? "" : search;
        return groupRepo.search(courseId, s, PageRequest.of(page, size))
                .map(g -> {
                    long memberCount = memberRepo.countByGroupId(g.getId());
                    return groupToDTO(g, memberCount);
                });
    }

    public CourseGroupDTO createGroup(SaveGroupRequest req) {
        Course course = courseRepo.findById(req.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found: " + req.getCourseId()));
        CourseGroup group = CourseGroup.builder()
                .course(course)
                .lecturerId(req.getLecturerId())
                .lecturerName(req.getLecturerName())
                .name(req.getName())
                .description(req.getDescription())
                .build();
        CourseGroup saved = groupRepo.save(group);
        return groupToDTO(saved, 0L);
    }

    public CourseGroupDTO updateGroup(UUID id, SaveGroupRequest req) {
        CourseGroup group = groupRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Group not found: " + id));
        if (req.getCourseId() != null) {
            Course course = courseRepo.findById(req.getCourseId())
                    .orElseThrow(() -> new RuntimeException("Course not found: " + req.getCourseId()));
            group.setCourse(course);
        }
        if (req.getLecturerId()   != null) group.setLecturerId(req.getLecturerId());
        if (req.getLecturerName() != null) group.setLecturerName(req.getLecturerName());
        if (req.getName()         != null) group.setName(req.getName());
        if (req.getDescription()  != null) group.setDescription(req.getDescription());
        CourseGroup saved = groupRepo.save(group);
        long memberCount = memberRepo.countByGroupId(saved.getId());
        return groupToDTO(saved, memberCount);
    }

    public void deleteGroup(UUID id) {
        groupRepo.deleteById(id);
    }

    // ── Members ───────────────────────────────────────────────────────────────

    public Page<GroupMemberDTO> listMembers(UUID courseId, UUID groupId, String search, int page, int size) {
        String s = (search == null || search.isBlank()) ? "" : search;
        return memberRepo.search(courseId, groupId, s, PageRequest.of(page, size))
                .map(m -> memberToDTO(m));
    }

    public GroupMemberDTO addMember(AddMemberRequest req) {
        CourseGroup group = groupRepo.findById(req.getGroupId())
                .orElseThrow(() -> new RuntimeException("Group not found: " + req.getGroupId()));
        GroupMember member = GroupMember.builder()
                .group(group)
                .courseId(req.getCourseId() != null ? req.getCourseId() : group.getCourse().getId())
                .studentId(req.getStudentId())
                .studentName(req.getStudentName())
                .build();
        return memberToDTO(memberRepo.save(member));
    }

    public void removeMember(UUID id) {
        memberRepo.deleteById(id);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private CourseGroupDTO groupToDTO(CourseGroup g, long memberCount) {
        return CourseGroupDTO.builder()
                .id(g.getId())
                .courseId(g.getCourse().getId())
                .courseName(g.getCourse().getName())
                .lecturerId(g.getLecturerId())
                .lecturerName(g.getLecturerName())
                .name(g.getName())
                .description(g.getDescription())
                .memberCount(memberCount)
                .createdAt(g.getCreatedAt())
                .build();
    }

    private GroupMemberDTO memberToDTO(GroupMember m) {
        return GroupMemberDTO.builder()
                .id(m.getId())
                .groupId(m.getGroup().getId())
                .groupName(m.getGroup().getName())
                .courseId(m.getCourseId())
                .courseName(m.getGroup().getCourse().getName())
                .studentId(m.getStudentId())
                .studentName(m.getStudentName())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
