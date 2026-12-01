package com.shopready.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ImageStorage {
    private static final Map<String, String> TYPES = Map.of("image/jpeg", ".jpg", "image/png", ".png", "image/webp", ".webp");
    private final Path dir;

    public ImageStorage(@Value("${app.upload-dir}") String uploadDir) throws IOException {
        this.dir = Path.of(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(dir);
    }

    public Path dir() { return dir; }

    /** Saves under a random name (never the client's file name) and returns that name. */
    public String save(MultipartFile file) {
        String ext = TYPES.get(file.getContentType());
        if (ext == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image must be JPG, PNG or WebP");
        String name = UUID.randomUUID() + ext;
        try {
            file.transferTo(dir.resolve(name));
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not save the image");
        }
        return name;
    }

    public void delete(String name) {
        if (name == null) return;
        try {
            Files.deleteIfExists(dir.resolve(Path.of(name).getFileName()));
        } catch (IOException ignored) {}
    }
}
