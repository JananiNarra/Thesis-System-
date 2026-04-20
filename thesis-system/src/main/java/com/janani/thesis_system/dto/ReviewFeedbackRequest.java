package com.janani.thesis_system.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class ReviewFeedbackRequest {
    
    @NotBlank(message = "Comments are required")
    private String comments;

    @NotBlank(message = "Recommendation is required")
    @Pattern(regexp = "^(APPROVE|MINOR_REVISION|MAJOR_REVISION|REJECT)$", message = "Invalid recommendation")
    private String recommendation;

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }

    public String getRecommendation() {
        return recommendation;
    }

    public void setRecommendation(String recommendation) {
        this.recommendation = recommendation;
    }
}
