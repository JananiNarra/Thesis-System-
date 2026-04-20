package com.janani.thesis_system.controller;

import com.janani.thesis_system.model.Publication;
import com.janani.thesis_system.service.PublicationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/publications")
@CrossOrigin("http://localhost:3000")
public class PublicationController {

    @Autowired
    private PublicationService service;

    @PostMapping("/publish/{thesisId}")
    public ResponseEntity<Publication> publishThesis(@PathVariable Long thesisId) {
        return ResponseEntity.ok(service.publishThesis(thesisId));
    }

    @GetMapping
    public ResponseEntity<List<Publication>> getAllPublications() {
        return ResponseEntity.ok(service.getAllPublications());
    }
}