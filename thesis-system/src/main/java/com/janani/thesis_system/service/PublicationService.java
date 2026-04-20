package com.janani.thesis_system.service;

import com.janani.thesis_system.enums.ThesisStatus;
import com.janani.thesis_system.exception.BusinessRuleException;
import com.janani.thesis_system.exception.ResourceNotFoundException;
import com.janani.thesis_system.model.Publication;
import com.janani.thesis_system.model.Thesis;
import com.janani.thesis_system.repository.PublicationRepository;
import com.janani.thesis_system.repository.ReviewRepository;
import com.janani.thesis_system.repository.ThesisRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class PublicationService {

    @Autowired
    private PublicationRepository publicationRepository;

    @Autowired
    private ThesisRepository thesisRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    public Publication publishThesis(Long thesisId) {
        Thesis thesis = thesisRepository.findById(thesisId)
                .orElseThrow(() -> new ResourceNotFoundException("Thesis not found"));

        if (thesis.getStatus() == ThesisStatus.REJECTED) {
            throw new BusinessRuleException("Rejected thesis cannot be published.");
        }

        if (thesis.getStatus() != ThesisStatus.APPROVED) {
            throw new BusinessRuleException("Thesis must be APPROVED before publication.");
        }

        if (reviewRepository.findByThesisId(thesisId).isEmpty()) {
            throw new BusinessRuleException("At least one review is required for publication.");
        }

        Publication pub = new Publication();
        pub.setThesis(thesis);
        pub.setDoi("10.1000/" + UUID.randomUUID().toString().substring(0, 8));
        pub.setStatus("PUBLISHED");

        thesis.setStatus(ThesisStatus.PUBLISHED);
        thesisRepository.save(thesis);

        return publicationRepository.save(pub);
    }

    public List<Publication> getAllPublications() {
        return publicationRepository.findAll();
    }
}