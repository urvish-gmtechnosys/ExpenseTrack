package com.expensetrack.ExpenseTrack.service.specification;
import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.enums.Role;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class UserSpecification {

    public static Specification<User> filterUsers(
            Role role,
            LocalDate fromDate,
            LocalDate toDate
    ) {
        return (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            // Exclude soft-deleted users
            predicates.add(
                    cb.isFalse(root.get("isDeleted"))
            );

            // Role filter
            if (role != null) {
                predicates.add(
                        cb.equal(root.get("role"), role)
                );
            }

            // From date: beginning of the selected day
            if (fromDate != null) {
                LocalDateTime startDate =
                        fromDate.atStartOfDay();

                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.get("createdAt"),
                                startDate
                        )
                );
            }

            // To date: include the entire selected day
            if (toDate != null) {
                LocalDateTime endDate =
                        toDate.plusDays(1).atStartOfDay();

                predicates.add(
                        cb.lessThan(
                                root.get("createdAt"),
                                endDate
                        )
                );
            }

//            System.out.println(role + " == " + fromDate + " == " + toDate );


            return cb.and(
                    predicates.toArray(new Predicate[0])
            );
        };
    }
}
