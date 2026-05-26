package com.codesync.backend.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "snippets")
public class Snippet {
    @Id
    private String id;

    private String title;

    private String content;

    private String language;

    private String userId;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
