package com.expensetrack.ExpenseTrack.repository;

import com.expensetrack.ExpenseTrack.entity.Expense;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ExpenseReportRepository
        extends JpaRepository<Expense, Long>,
        JpaSpecificationExecutor<Expense> {
}
