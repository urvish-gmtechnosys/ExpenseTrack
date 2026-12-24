package com.expensetrack.ExpenseTrack.exception;

public class GetExpensesValidationException extends RuntimeException{
    public GetExpensesValidationException(String msg){
        super(msg);
    }
}
