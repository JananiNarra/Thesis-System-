package com.janani.thesis_system.controller;

import com.janani.thesis_system.dto.ThesisCreateRequest;
import com.janani.thesis_system.enums.ThesisStatus;
import com.janani.thesis_system.model.Thesis;
import com.janani.thesis_system.model.ThesisDocument;
import com.janani.thesis_system.service.ThesisService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/thesis")
@CrossOrigin("http://localhost:3000")
public class ThesisController {

    @Autowired
    private ThesisService service;

    @PostMapping("/create")
    public ResponseEntity<Thesis> create(@Valid @RequestBody ThesisCreateRequest request) {
        return ResponseEntity.ok(service.createThesis(request));
    }

    @PostMapping("/{id}/upload")
    public ResponseEntity<ThesisDocument> uploadDocument(
            @PathVariable Long id, 
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(service.uploadDocument(id, file));
    }

    @PostMapping("/submit/{id}")
    public ResponseEntity<Thesis> submit(@PathVariable Long id) {
        return ResponseEntity.ok(service.submitThesis(id));
    }

    @GetMapping
    public ResponseEntity<List<Thesis>> getAll() {
        return ResponseEntity.ok(service.getAllThesis());
    }

    @GetMapping("/{id}/documents")
    public ResponseEntity<List<ThesisDocument>> getDocuments(@PathVariable Long id) {
        return ResponseEntity.ok(service.getThesisDocuments(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Thesis> updateStatus(@PathVariable Long id,
                                               @RequestParam ThesisStatus status) {
        return ResponseEntity.ok(service.updateStatus(id, status));
    }

    @GetMapping("/author/{authorId}")
    public ResponseEntity<List<Thesis>> getByAuthor(@PathVariable Long authorId) {
        return ResponseEntity.ok(service.getThesesByAuthor(authorId));
    }

    @GetMapping("/document/{id}/view")
    public ResponseEntity<Resource> viewDocument(@PathVariable Long id) throws MalformedURLException {
        ThesisDocument doc = service.getDocumentById(id);
        Path filePath = Paths.get(doc.getFileUrl());
        Resource resource = new UrlResource(filePath.toUri());

        if (resource.exists()) {
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filePath.getFileName().toString() + "\"")
                    .body(resource);
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}