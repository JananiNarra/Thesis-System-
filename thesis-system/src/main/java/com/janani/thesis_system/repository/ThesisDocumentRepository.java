package com.janani.thesis_system.repository;

import com.janani.thesis_system.model.ThesisDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ThesisDocumentRepository extends JpaRepository<ThesisDocument, Long> {
    List<ThesisDocument> findByThesisIdOrderByVersionNumberDesc(Long thesisId);
}
