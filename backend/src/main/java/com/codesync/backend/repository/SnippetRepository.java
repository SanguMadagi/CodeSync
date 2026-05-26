package com.codesync.backend.repository;

import com.codesync.backend.entity.Snippet;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SnippetRepository extends MongoRepository<Snippet, String> {
    List<Snippet> findByUserId(String userId);
}
