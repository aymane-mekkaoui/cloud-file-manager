package com.example.cloudfilemanager.dto;

public record FileUploadResponse(
        String fileName,
        String originalFileName,
        String contentType,
        long size,
        String url,
        String message
) {}
