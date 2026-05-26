package com.codesync.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class MailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendEmail(String to, String subject, String body) {
        log.info("Preparing to send email to: {} with subject: {}", to, subject);
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("CodeSync <noreply@codesync.com>");
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            
            log.debug("Calling mailSender.send() for: {}", to);
            mailSender.send(message);
            log.info("Email sent successfully to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to: {}. Error: {}", to, e.getMessage(), e);
        }
    }

    public void sendOtpEmail(String to, String otp) {
        log.debug("Building OTP email for: {}", to);
        String subject = "Your CodeSync Verification Code";
        String body = "Welcome to CodeSync!\n\n" +
                "Your verification code is: " + otp + "\n" +
                "This code will expire in 5 minutes.\n\n" +
                "If you did not request this code, please ignore this email.";
        sendEmail(to, subject, body);
    }
}
