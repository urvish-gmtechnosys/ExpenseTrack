package com.expensetrack.ExpenseTrack.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@RequiredArgsConstructor
@Builder
@Entity
@Table(
        name = "expenses",
        indexes = {
                @Index(
                        name = "idx_expenses_user_deleted_date",
                        columnList = "user_id, is_deleted, expense_date"
                ),
                @Index(
                        name = "idx_expenses_user_deleted_category",
                        columnList = "user_id, is_deleted, category_id"
                )
        }
)
public class Expense {

    @Id
    @GeneratedValue( strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false , precision = 12 , scale = 2)
    private BigDecimal amount;

    @Column(name = "expense_date" , nullable = false)
    private LocalDate expenseDate;


    @Column(columnDefinition = "TEXT")
    private String notes;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "created_at", nullable = false , updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated", nullable = false )
    private LocalDateTime updatedAt;

    @Column(nullable = false)
    private boolean isDeleted = false;

}
