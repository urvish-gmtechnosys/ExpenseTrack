package com.expensetrack.ExpenseTrack.dto.response;

public record GeneratedReport(
        byte[] content,
        String contentType,
        String filename
) {
}
