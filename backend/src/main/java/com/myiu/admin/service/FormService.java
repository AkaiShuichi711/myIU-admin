package com.myiu.admin.service;

import com.myiu.admin.dto.FormSubmissionDTO;
import com.myiu.admin.dto.FormTemplateDTO;
import com.myiu.admin.dto.SaveFormTemplateRequest;
import com.myiu.admin.entity.FormSubmission;
import com.myiu.admin.entity.FormTemplate;
import com.myiu.admin.repository.FormSubmissionRepository;
import com.myiu.admin.repository.FormTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class FormService {

    private final FormTemplateRepository templateRepo;
    private final FormSubmissionRepository submissionRepo;

    // ─── Templates ─────────────────────────────────────────────────────────

    public Page<FormTemplateDTO> listTemplates(String search, Boolean active, int page, int size) {
        String s = (search == null || search.isBlank()) ? "" : search;
        return templateRepo.search(s, active, PageRequest.of(page, size)).map(this::toTemplateDTO);
    }

    public FormTemplateDTO createTemplate(SaveFormTemplateRequest req) {
        FormTemplate t = FormTemplate.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .fileUrl(req.getFileUrl())
                .fileName(req.getFileName())
                .fileType(req.getFileType() != null ? req.getFileType() : "pdf")
                .category(req.getCategory() != null ? req.getCategory() : "academic")
                .sortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0)
                .isActive(true)
                .build();
        return toTemplateDTO(templateRepo.save(t));
    }

    public FormTemplateDTO updateTemplate(UUID id, SaveFormTemplateRequest req) {
        FormTemplate t = templateRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Form template not found: " + id));
        if (req.getTitle() != null)       t.setTitle(req.getTitle());
        if (req.getDescription() != null) t.setDescription(req.getDescription());
        if (req.getFileUrl() != null)     t.setFileUrl(req.getFileUrl());
        if (req.getFileName() != null)    t.setFileName(req.getFileName());
        if (req.getFileType() != null)    t.setFileType(req.getFileType());
        if (req.getCategory() != null)    t.setCategory(req.getCategory());
        if (req.getSortOrder() != null)   t.setSortOrder(req.getSortOrder());
        return toTemplateDTO(templateRepo.save(t));
    }

    public void deleteTemplate(UUID id) {
        if (!templateRepo.existsById(id)) throw new RuntimeException("Form template not found: " + id);
        templateRepo.deleteById(id);
    }

    public FormTemplateDTO toggleTemplate(UUID id) {
        FormTemplate t = templateRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Form template not found: " + id));
        t.setActive(!t.isActive());
        return toTemplateDTO(templateRepo.save(t));
    }

    // ─── Submissions ───────────────────────────────────────────────────────

    public Page<FormSubmissionDTO> listSubmissions(String search, String status, int page, int size) {
        String s = (search == null || search.isBlank()) ? "" : search;
        String st = (status == null || status.isBlank()) ? null : status;
        return submissionRepo.search(s, st, PageRequest.of(page, size)).map(this::toSubmissionDTO);
    }

    public FormSubmissionDTO updateSubmissionStatus(UUID id, String status, String rejectionReason) {
        FormSubmission sub = submissionRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Submission not found: " + id));
        sub.setStatus(status);
        if ("rejected".equals(status) && rejectionReason != null) {
            sub.setRejectionReason(rejectionReason);
        } else {
            sub.setRejectionReason(null);
        }
        return toSubmissionDTO(submissionRepo.save(sub));
    }

    // ─── Mappers ───────────────────────────────────────────────────────────

    private FormTemplateDTO toTemplateDTO(FormTemplate t) {
        return FormTemplateDTO.builder()
                .id(t.getId())
                .title(t.getTitle())
                .description(t.getDescription())
                .fileUrl(t.getFileUrl())
                .fileName(t.getFileName())
                .fileType(t.getFileType())
                .category(t.getCategory())
                .sortOrder(t.getSortOrder())
                .isActive(t.isActive())
                .createdAt(t.getCreatedAt())
                .build();
    }

    private FormSubmissionDTO toSubmissionDTO(FormSubmission s) {
        return FormSubmissionDTO.builder()
                .id(s.getId())
                .submitterId(s.getSubmitterId())
                .submitterName(s.getSubmitterName())
                .submitterEmail(s.getSubmitterEmail())
                .formTemplateId(s.getFormTemplateId())
                .formTitle(s.getFormTitle())
                .uploadedFileUrl(s.getUploadedFileUrl())
                .approverEmail(s.getApproverEmail())
                .approverName(s.getApproverName())
                .status(s.getStatus())
                .rejectionReason(s.getRejectionReason())
                .createdAt(s.getCreatedAt())
                .build();
    }
}
