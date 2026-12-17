package com.expensetrack.ExpenseTrack.service.specification;

import com.expensetrack.ExpenseTrack.entity.Expense;
import com.expensetrack.ExpenseTrack.dto.request.ExpenseReportRequest;

import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

public class ExpenseReportSpecification {

    public static Specification<Expense> build(
            Long userId,
            ExpenseReportRequest request,
            LocalDate startDate,
            LocalDate endDate
    ) {

        return (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            // Only authenticated user's expenses
            predicates.add(
                    cb.equal(
                            root.get("user").get("id"),
                            userId
                    )
            );

            // Exclude deleted expenses
            predicates.add(
                    cb.isFalse(root.get("isDeleted"))
            );

            // Fetch category for report mapping
            root.fetch("category", JoinType.LEFT);

            query.distinct(true);

            // Date filtering
            if (request.getPeriod() != null) {

                if (request.getPeriod().name().equals("SELECTED_MONTHS")) {

                    List<Predicate> monthPredicates = new ArrayList<>();

                    for (String month : request.getSelectedMonths()) {

                        YearMonth yearMonth = YearMonth.parse(month);

                        LocalDate firstDay = yearMonth.atDay(1);
                        LocalDate lastDay = yearMonth.atEndOfMonth();

                        monthPredicates.add(
                                cb.between(
                                        root.get("expenseDate"),
                                        firstDay,
                                        lastDay
                                )
                        );
                    }

                    predicates.add(
                            cb.or(monthPredicates.toArray(new Predicate[0]))
                    );

                } else if (startDate != null && endDate != null) {

                    predicates.add(
                            cb.between(
                                    root.get("expenseDate"),
                                    startDate,
                                    endDate
                            )
                    );

                } else if (startDate != null) {

                    predicates.add(
                            cb.greaterThanOrEqualTo(
                                    root.get("expenseDate"),
                                    startDate
                            )
                    );

                } else if (endDate != null) {

                    predicates.add(
                            cb.lessThanOrEqualTo(
                                    root.get("expenseDate"),
                                    endDate
                            )
                    );
                }
            }

            // Category filtering
            if (request.getCategoryIds() != null
                    && !request.getCategoryIds().isEmpty()) {

                predicates.add(
                        root.get("category")
                                .get("id")
                                .in(request.getCategoryIds())
                );
            }

            // Minimum amount
            if (request.getMinAmount() != null) {

                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.get("amount"),
                                request.getMinAmount()
                        )
                );
            }

            // Maximum amount
            if (request.getMaxAmount() != null) {

                predicates.add(
                        cb.lessThanOrEqualTo(
                                root.get("amount"),
                                request.getMaxAmount()
                        )
                );
            }

            return cb.and(
                    predicates.toArray(new Predicate[0])
            );
        };
    }
}
