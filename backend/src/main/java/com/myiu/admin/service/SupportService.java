package com.myiu.admin.service;

import com.myiu.admin.dto.SupportTicketDTO;
import com.myiu.admin.dto.UpdateSupportStatusRequest;
import com.myiu.admin.entity.SupportTicket;
import com.myiu.admin.repository.SupportTicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class SupportService {

    private final SupportTicketRepository ticketRepo;

    public Page<SupportTicketDTO> list(String status, String search, int page, int size) {
        String s = (search == null || search.isBlank()) ? "" : search;
        String st = (status == null || status.isBlank()) ? null : status;
        return ticketRepo.search(st, s, PageRequest.of(page, size)).map(this::toDTO);
    }

    public SupportTicketDTO updateStatus(UUID id, UpdateSupportStatusRequest req) {
        SupportTicket ticket = ticketRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found: " + id));
        if (req.getStatus()     != null) ticket.setStatus(req.getStatus());
        if (req.getResponse()   != null) ticket.setResponse(req.getResponse());
        if (req.getResolvedBy() != null) ticket.setResolvedBy(req.getResolvedBy());
        return toDTO(ticketRepo.save(ticket));
    }

    private SupportTicketDTO toDTO(SupportTicket t) {
        return SupportTicketDTO.builder()
                .id(t.getId())
                .submitterId(t.getSubmitterId())
                .submitterName(t.getSubmitterName())
                .submitterEmail(t.getSubmitterEmail())
                .service(t.getService())
                .need(t.getNeed())
                .description(t.getDescription())
                .attachmentUrl(t.getAttachmentUrl())
                .status(t.getStatus())
                .response(t.getResponse())
                .resolvedBy(t.getResolvedBy())
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .build();
    }
}
