package com.codesync.backend.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "otp_tokens")
public class OtpToken {
    @Id
    private String id;

    private String email;

    private String otp;

    private OtpType type;

    @Indexed(expireAfterSeconds = 300) // 5 minutes
    private Date createdAt;

    public enum OtpType {
        REGISTRATION,
        PASSWORD_RESET
    }
}
