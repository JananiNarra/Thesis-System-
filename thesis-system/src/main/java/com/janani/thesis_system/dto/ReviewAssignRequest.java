package com.janani.thesis_system.dto;

import jakarta.validation.constraints.NotNull;

public class ReviewAssignRequest {

    @NotNull(message = "Thesis ID is required")
    private Long thesisId;

    @NotNull(message = "Reviewer ID is required")
    private Long reviewerId;

    public Long getThesisId() {
        return thesisId;
    }

    public void setThesisId(Long thesisId) {
        this.thesisId = thesisId;
    }

    public Long getReviewerId() {
        return reviewerId;
    }

    public void setReviewerId(Long reviewerId) {
        this.reviewerId = reviewerId;
    }
}
