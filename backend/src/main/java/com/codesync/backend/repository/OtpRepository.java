package com.codesync.backend.repository;

import com.codesync.backend.entity.OtpToken;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface OtpRepository extends MongoRepository<OtpToken, String> {
    Optional<OtpToken> findByEmailAndOtpAndType(String email, String otp, OtpToken.OtpType type);
    void deleteByEmailAndType(String email, OtpToken.OtpType type);
}
