package com.janani.thesis_system.dto;

import com.janani.thesis_system.enums.ReviewStatus;
import com.janani.thesis_system.enums.ThesisStatus;

public class ThesisResponse {
    private Long id;
    private String title;
    private String description;
    private ThesisStatus status;
    private Long authorId;
    private String authorName;

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public ThesisStatus getStatus() { return status; }
    public void setStatus(ThesisStatus status) { this.status = status; }
    public Long getAuthorId() { return authorId; }
    public void setAuthorId(Long authorId) { this.authorId = authorId; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
}
