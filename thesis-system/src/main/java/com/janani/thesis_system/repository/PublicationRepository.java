package com.janani.thesis_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.janani.thesis_system.model.Publication;

@Repository
public interface PublicationRepository extends JpaRepository<Publication, Long> {
}