package com.gramconnect.service;

import io.minio.*;
import io.minio.http.Method;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
public class FileStorageService {

    private final MinioClient minioClient;
    private final String bucketName;
    private final boolean minioEnabled;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final List<String> ALLOWED_TYPES = Arrays.asList(
            "image/jpeg", "image/png", "image/webp", "image/gif");

    public FileStorageService(
            @Value("${gramconnect.minio.endpoint}") String endpoint,
            @Value("${gramconnect.minio.access-key}") String accessKey,
            @Value("${gramconnect.minio.secret-key}") String secretKey,
            @Value("${gramconnect.minio.bucket-name}") String bucketName) {
        this.bucketName = bucketName;
        boolean enabled = false;
        MinioClient client = null;
        try {
            client = MinioClient.builder()
                    .endpoint(endpoint)
                    .credentials(accessKey, secretKey)
                    .build();
            enabled = true;
            log.info("MinIO client initialized at {}", endpoint);
        } catch (Exception e) {
            log.warn("MinIO not available — file uploads will return placeholder URLs. {}", e.getMessage());
        }
        this.minioClient = client;
        this.minioEnabled = enabled;
    }

    public String uploadFile(MultipartFile file, String folder) {
        validateFile(file);

        if (!minioEnabled || minioClient == null) {
            return saveLocally(file, folder);
        }

        try {
            ensureBucketExists();
            String objectName = folder + "/" + UUID.randomUUID() + getExtension(file);

            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucketName)
                    .object(objectName)
                    .stream(file.getInputStream(), file.getSize(), -1)
                    .contentType(file.getContentType())
                    .build());

            return minioClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                    .method(Method.GET)
                    .bucket(bucketName)
                    .object(objectName)
                    .build());
        } catch (Exception e) {
            log.warn("MinIO upload unavailable ({}), falling back to local storage.", e.getMessage());
            return saveLocally(file, folder);
        }
    }

    private String saveLocally(MultipartFile file, String folder) {
        try {
            String filename = UUID.randomUUID() + getExtension(file);
            Path dir = Paths.get("uploads", folder).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Path target = dir.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return "/api/uploads/" + folder + "/" + filename;
        } catch (Exception ex) {
            log.error("Local file upload fallback failed: {}", ex.getMessage());
            throw new RuntimeException("File upload failed: " + ex.getMessage());
        }
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be empty.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size exceeds the 10MB limit.");
        }
        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException("Only JPEG, PNG, WebP and GIF images are allowed.");
        }
    }

    private void ensureBucketExists() throws Exception {
        boolean exists = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucketName).build());
        if (!exists) {
            minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucketName).build());
        }
    }

    private String getExtension(MultipartFile file) {
        String original = file.getOriginalFilename();
        if (original != null && original.contains(".")) {
            return original.substring(original.lastIndexOf('.'));
        }
        return ".jpg";
    }
}
