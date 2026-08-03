package com.myiu.admin.dto;

import java.util.List;

public record ProvisionResultDTO(
        int createAttempted,
        int createSucceeded,
        int createSkipped,
        boolean createLimitHit,
        int deleteAttempted,
        int deleteSucceeded,
        int deleteSkipped,
        boolean deleteLimitHit,
        List<String> created,
        List<String> deactivated,
        List<String> errors
) {}
