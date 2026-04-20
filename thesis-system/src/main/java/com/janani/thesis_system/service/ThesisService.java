package com.janani.thesis_system.service;

import com.janani.thesis_system.dto.ThesisCreateRequest;
import com.janani.thesis_system.enums.ThesisStatus;
import com.janani.thesis_system.exception.BusinessRuleException;
import com.janani.thesis_system.exception.ResourceNotFoundException;
import com.janani.thesis_system.model.Thesis;
import com.janani.thesis_system.model.ThesisDocument;
import com.janani.thesis_system.model.User;
import com.janani.thesis_system.repository.ThesisDocumentRepository;
import com.janani.thesis_system.repository.ThesisRepository;
import com.janani.thesis_system.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ThesisService {

    @Autowired
    private ThesisRepository thesisRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ThesisDocumentRepository documentRepository;

    private final String UPLOAD_DIR = "uploads/";

    public Thesis createThesis(ThesisCreateRequest request) {
        User author = userRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Thesis thesis = new Thesis();
        thesis.setTitle(request.getTitle());
        thesis.setDescription(request.getDescription());
        thesis.setAuthor(author);
        thesis.setStatus(ThesisStatus.DRAFT);
        
        return thesisRepository.save(thesis);
    }

    public ThesisDocument uploadDocument(Long thesisId, MultipartFile file) throws IOException {
        Thesis thesis = thesisRepository.findById(thesisId)
                .orElseThrow(() -> new ResourceNotFoundException("Thesis not found"));

        if (thesis.getStatus() != ThesisStatus.DRAFT && thesis.getStatus() != ThesisStatus.REVISION_REQUIRED) {
            throw new BusinessRuleException("Cannot upload document in the current status: " + thesis.getStatus());
        }

        File uploadDir = new File(UPLOAD_DIR);
        if (!uploadDir.exists()) {
            uploadDir.mkdirs();
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename != null && !originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new BusinessRuleException("Only PDF files are allowed.");
        }

        String fileName = UUID.randomUUID().toString() + "_" + originalFilename;
        Path filePath = Paths.get(UPLOAD_DIR + fileName);
        Files.write(filePath, file.getBytes());

        List<ThesisDocument> existingDocs = documentRepository.findByThesisIdOrderByVersionNumberDesc(thesisId);
        int newVersion = existingDocs.isEmpty() ? 1 : existingDocs.get(0).getVersionNumber() + 1;

        ThesisDocument document = new ThesisDocument();
        document.setThesis(thesis);
        document.setFileUrl(filePath.toString());
        document.setUploadDate(LocalDateTime.now());
        document.setVersionNumber(newVersion);

        return documentRepository.save(document);
    }

    public Thesis submitThesis(Long id) {
        Thesis t = thesisRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Thesis not found"));
        
        List<ThesisDocument> docs = documentRepository.findByThesisIdOrderByVersionNumberDesc(id);
        if(docs.isEmpty()) {
            throw new BusinessRuleException("Please upload a document before submitting.");
        }

        t.setStatus(ThesisStatus.SUBMITTED);
        return thesisRepository.save(t);
    }

    public Thesis updateStatus(Long id, ThesisStatus status) {
        Thesis t = thesisRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Thesis not found"));
        t.setStatus(status);
        return thesisRepository.save(t);
    }

    public List<Thesis> getAllThesis() {
        return thesisRepository.findAll();
    }
    
    public List<ThesisDocument> getThesisDocuments(Long thesisId) {
        return documentRepository.findByThesisIdOrderByVersionNumberDesc(thesisId);
    }

    public List<Thesis> getThesesByAuthor(Long authorId) {
        return thesisRepository.findByAuthorId(authorId);
    }

    public ThesisDocument getDocumentById(Long documentId) {
        return documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
    }
}