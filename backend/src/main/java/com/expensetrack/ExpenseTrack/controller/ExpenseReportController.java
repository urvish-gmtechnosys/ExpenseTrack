package com.expensetrack.ExpenseTrack.controller;

import com.expensetrack.ExpenseTrack.dto.request.ExpenseReportRequest;
import com.expensetrack.ExpenseTrack.dto.response.GeneratedReport;
import com.expensetrack.ExpenseTrack.service.ExpenseReportService;

import com.expensetrack.ExpenseTrack.service.impl.CurrentUserServiceImpl;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses/reports")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class ExpenseReportController {

    private final ExpenseReportService expenseReportService;
    private final CurrentUserServiceImpl currentUserService;

    @PostMapping("/export")
    public ResponseEntity<byte[]> exportReport(@Valid @RequestBody ExpenseReportRequest request) {

        GeneratedReport report = expenseReportService.generateReport(currentUserService.getCurrentUserId(),request);

        HttpHeaders headers = new HttpHeaders();

        headers.setContentType(
                MediaType.parseMediaType(report.contentType())
        );

        headers.setContentDisposition(
                ContentDisposition.attachment()
                        .filename(report.filename())
                        .build()
        );

        headers.setContentLength(
                report.content().length
        );

        headers.setCacheControl("no-store");

        return ResponseEntity.ok()
                .headers(headers)
                .body(report.content());
    }
}
