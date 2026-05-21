package com.example.cloudfilemanager.service;

import com.example.cloudfilemanager.dto.FileUploadResponse;
import com.example.cloudfilemanager.exception.FileUploadException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final long MAX_FILE_SIZE = 50L * 1024L * 1024L;
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/gif",
            "application/pdf",
            "text/plain",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    private final S3Client s3Client;

    @Value("${aws.s3.bucket}")
    private String bucketName;

    @Value("${aws.region}")
    private String region;

    public FileStorageService(S3Client s3Client) {
        this.s3Client = s3Client;
    }

    public FileUploadResponse uploadFile(MultipartFile file) {
        validateFile(file);

        String originalName = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        String safeOriginalName = originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
        String key = "uploads/" + LocalDate.now() + "/" + UUID.randomUUID() + "-" + safeOriginalName;

        try {
            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .contentType(file.getContentType())
                    .contentLength(file.getSize())
                    .build();

            s3Client.putObject(request, RequestBody.fromBytes(file.getBytes()));

            String encodedKey = URLEncoder.encode(key, StandardCharsets.UTF_8).replace("+", "%20");
            String url = "https://" + bucketName + ".s3." + region + ".amazonaws.com/" + encodedKey;

            return new FileUploadResponse(
                    key,
                    originalName,
                    file.getContentType(),
                    file.getSize(),
                    url,
                    "File uploaded successfully"
            );
        } catch (IOException ex) {
            throw new FileUploadException("Could not read file data", ex);
        } catch (Exception ex) {
            throw new FileUploadException("Upload to S3 failed. Check AWS credentials, bucket name, and permissions.", ex);
        }
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileUploadException("Please select a file before uploading.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new FileUploadException("File is too large. Maximum size is 50MB.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new FileUploadException("File type not allowed. Upload images, PDFs, text files, or Word documents.");
        }
    }
}
