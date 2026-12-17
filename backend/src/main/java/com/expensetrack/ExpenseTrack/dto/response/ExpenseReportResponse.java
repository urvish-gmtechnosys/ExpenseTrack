package com.expensetrack.ExpenseTrack.dto.response;

import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlElementWrapper;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlRootElement;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JacksonXmlRootElement(localName = "expenseReport")
public class ExpenseReportResponse {

    private String reportTitle;

    private LocalDateTime generatedAt;

    private String period;

    private ExpenseReportSummary summary;

    @JacksonXmlElementWrapper(localName = "expenses")
    private List<ExpenseReportItem> expenses;
}
