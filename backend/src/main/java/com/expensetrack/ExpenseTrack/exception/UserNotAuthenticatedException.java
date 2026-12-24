package com.expensetrack.ExpenseTrack.exception;

public class UserNotAuthenticatedException extends RuntimeException{

    public UserNotAuthenticatedException(String msg){
        super(msg);
    }
}
