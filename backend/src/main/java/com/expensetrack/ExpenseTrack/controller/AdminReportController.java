package com.expensetrack.ExpenseTrack.controller;

import com.expensetrack.ExpenseTrack.enums.ReportFormat;
import com.expensetrack.ExpenseTrack.service.UserReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminReportController {

    private final UserReportService userReportService;

    @GetMapping("/users/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportUsers(

            @RequestParam(defaultValue = "ALL")
            String role,

            @RequestParam(required = false)
            @DateTimeFormat(pattern = "dd-MM-yyyy")
            LocalDate fromDate,

            @RequestParam(required = false)
            @DateTimeFormat(pattern = "dd-MM-yyyy")
            LocalDate toDate,

            @RequestParam
            ReportFormat format

    ) throws Exception {

//        System.out.println(role + " == " + fromDate + " == " + toDate );


        byte[] file = userReportService.generateUserReport(
                role,
                fromDate,
                toDate,
                format
        );

//        System.out.println(role + " == " + fromDate + " == " + toDate );


        String filename = "users-report." + format.name().toLowerCase();

        String contentType = switch (format) {
            case PDF -> "application/pdf";
            case CSV -> "text/csv";
            case XML -> "application/xml";
        };

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + filename + "\""
                )
                .contentType(
                        MediaType.parseMediaType(contentType)
                )
                .contentLength(file.length)
                .body(file);
    }
}
