package com.devsentry.review.dto;

import com.devsentry.review.domain.FindingSeverity;
import com.devsentry.review.domain.FindingSource;
import com.devsentry.review.domain.ReviewFinding;

import java.util.UUID;

public record FindingResponse(
        UUID id,
        String ruleId,
        String category,
        FindingSeverity severity,
        FindingSource source,
        String filePath,
        Integer lineNumber,
        String title,
        String description,
        String suggestion
) {
    public static FindingResponse from(ReviewFinding finding) {
        return new FindingResponse(
                finding.getId(),
                finding.getRuleId(),
                finding.getCategory(),
                finding.getSeverity(),
                finding.getSource(),
                finding.getFilePath(),
                finding.getLineNumber(),
                finding.getTitle(),
                finding.getDescription(),
                finding.getSuggestion());
    }
}
