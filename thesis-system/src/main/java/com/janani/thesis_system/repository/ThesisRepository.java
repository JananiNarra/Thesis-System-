package com.janani.thesis_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.janani.thesis_system.model.Thesis;
import java.util.List;

@Repository
public interface ThesisRepository extends JpaRepository<Thesis, Long> {
    List<Thesis> findByAuthorId(Long authorId);
}