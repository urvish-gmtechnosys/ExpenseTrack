package com.expensetrack.ExpenseTrack.dto.response;

import lombok.*;

@Data
@Builder
public class CategoryResponse {

    private Long id;
    private String name;
    private String imageName;
    private String imageUrl;
}
