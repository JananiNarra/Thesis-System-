package com.janani.thesis_system.service;

import com.janani.thesis_system.dto.ReviewAssignRequest;
import com.janani.thesis_system.dto.ReviewFeedbackRequest;
import com.janani.thesis_system.enums.ReviewStatus;
import com.janani.thesis_system.enums.ThesisStatus;
import com.janani.thesis_system.exception.BusinessRuleException;
import com.janani.thesis_system.exception.ResourceNotFoundException;
import com.janani.thesis_system.model.Review;
import com.janani.thesis_system.model.Thesis;
import com.janani.thesis_system.model.User;
import com.janani.thesis_system.model.ThesisDocument;
import com.janani.thesis_system.repository.ReviewRepository;
import com.janani.thesis_system.repository.ThesisDocumentRepository;
import com.janani.thesis_system.repository.ThesisRepository;
import com.janani.thesis_system.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private ThesisRepository thesisRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ThesisDocumentRepository documentRepository;

    public Review assignReviewer(ReviewAssignRequest request) {
        Thesis thesis = thesisRepository.findById(request.getThesisId())
                .orElseThrow(() -> new ResourceNotFoundException("Thesis not found"));
        
        List<ThesisDocument> docs = documentRepository.findByThesisIdOrderByVersionNumberDesc(thesis.getId());
        if (docs.isEmpty()) {
            throw new BusinessRuleException("Thesis must have at least one uploaded document before a reviewer can be assigned.");
        }

        User reviewer = userRepository.findById(request.getReviewerId())
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found"));

        if (!reviewer.getRole().name().equals("REVIEWER")) {
            throw new BusinessRuleException("Assigned user is not a REVIEWER.");
        }

        Review review = new Review();
        review.setThesis(thesis);
        review.setReviewer(reviewer);
        review.setStatus(ReviewStatus.ASSIGNED);
        
        if (thesis.getStatus() == ThesisStatus.SUBMITTED || thesis.getStatus() == ThesisStatus.DRAFT) {
            thesis.setStatus(ThesisStatus.UNDER_REVIEW);
            thesisRepository.save(thesis);
        }

        return reviewRepository.save(review);
    }

    public Review submitReview(Long id, ReviewFeedbackRequest request) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        if (review.getStatus() == ReviewStatus.CLOSED) {
            throw new BusinessRuleException("This review is already closed.");
        }

        review.setComments(request.getComments());
        review.setRecommendation(request.getRecommendation());
        review.setStatus(ReviewStatus.REVIEW_SUBMITTED);
        
        Review savedReview = reviewRepository.save(review);

        Thesis thesis = review.getThesis();
        switch (request.getRecommendation()) {
            case "APPROVE":
            case "MINOR_REVISION":
                thesis.setStatus(ThesisStatus.APPROVED);
                break;
            case "MAJOR_REVISION":
                thesis.setStatus(ThesisStatus.REVISION_REQUIRED);
                break;
            case "REJECT":
                thesis.setStatus(ThesisStatus.REJECTED);
                break;
        }
        thesisRepository.save(thesis);

        return savedReview;
    }

    public List<Review> getAllReviews() {
        return reviewRepository.findAll();
    }
}