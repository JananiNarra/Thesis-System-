package com.janani.thesis_system.controller;

import com.janani.thesis_system.dto.ReviewAssignRequest;
import com.janani.thesis_system.dto.ReviewFeedbackRequest;
import com.janani.thesis_system.model.Review;
import com.janani.thesis_system.service.ReviewService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviewers")
@CrossOrigin("http://localhost:3000")
public class ReviewController {

    @Autowired
    private ReviewService service;

    @PostMapping("/assign")
    public ResponseEntity<Review> assignReviewer(@Valid @RequestBody ReviewAssignRequest request) {
        return ResponseEntity.ok(service.assignReviewer(request));
    }

    @PostMapping("/{id}/feedback")
    public ResponseEntity<Review> submitFeedback(@PathVariable Long id, @Valid @RequestBody ReviewFeedbackRequest request) {
        return ResponseEntity.ok(service.submitReview(id, request));
    }

    @GetMapping
    public ResponseEntity<List<Review>> getAllReviews() {
        return ResponseEntity.ok(service.getAllReviews());
    }
}