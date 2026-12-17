package com.expensetrack.ExpenseTrack.dto.response;

import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlElementWrapper;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlProperty;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlRootElement;

import java.util.List;

@JacksonXmlRootElement(localName = "users")
public record UserReport(
        @JacksonXmlElementWrapper(useWrapping = false)
        @JacksonXmlProperty(localName = "user")
        List<UserReportDTO> users
) {}
