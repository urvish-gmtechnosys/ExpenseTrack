package com.expensetrack.ExpenseTrack.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CategoryImageService {

    @Value("${app.upload.category-dir}")
    private String uploadDirectory;

    @Value("${app.upload.category-url}")
    private String imageUrlPrefix;

    private static final Set<String> ALLOWED_TYPES =
            Set.of("image/jpeg", "image/png", "image/webp");

    private static final long MAX_FILE_SIZE = ( 5 * (1024 * 1024));

    public String saveImage(MultipartFile file, Long adminId) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Category image is required");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Category image must not exceed 5 MB"
            );
        }

        String contentType = file.getContentType();

        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new IllegalArgumentException(
                    "Only JPG, PNG and WEBP images are allowed"
            );
        }

        String extension = switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new IllegalArgumentException(
                    "Unsupported image format"
            );
        };

        String timestamp = LocalDateTime.now(ZoneId.systemDefault())
                .format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss_SSS"));

        String filename = timestamp
                + "_admin_" + adminId
                + "_" + UUID.randomUUID()
                + extension;

        try {
            Path directory = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize();

            Files.createDirectories(directory);

            Path destination = directory.resolve(filename).normalize();

            if (!destination.startsWith(directory)) {
                throw new IllegalArgumentException("Invalid image filename");
            }

            file.transferTo(destination);

            return filename;

        } catch (IOException ex) {
            throw new RuntimeException(
                    "Unable to save category image", ex
            );
        }
    }

    public String getImageUrl(String filename) {
        return imageUrlPrefix + "/" + filename;
    }

    public void deleteImage(String filename) {

        if (filename == null || filename.isBlank()) {
            return;
        }

        try {
            Path directory = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize();

            Path imagePath = directory.resolve(filename).normalize();

            if (!imagePath.startsWith(directory)) {
                throw new IllegalArgumentException("Invalid image path");
            }

            Files.deleteIfExists(imagePath);

        } catch (IOException ex) {
            throw new RuntimeException(
                    "Unable to delete category image", ex
            );
        }
    }
}