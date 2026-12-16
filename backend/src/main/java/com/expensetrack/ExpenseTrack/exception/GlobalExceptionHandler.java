package com.expensetrack.ExpenseTrack.exception;

import com.expensetrack.ExpenseTrack.dto.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.converter.HttpMessageNotReadableException;

import java.util.LinkedHashMap;

@RestControllerAdvice
public class GlobalExceptionHandler {

//    @ExceptionHandler(ResourceNotFoundException.class)
//    public ResponseEntity<ApiResponse<Void>> handleNotFound( ResourceNotFoundException ex) {
//
//        return ResponseEntity.status(HttpStatus.NOT_FOUND)
//                .body(ApiResponse.<Void>builder()
//                        .success(false)
//                        .message(ex.getMessage())
//                        .build());
//    }

//    @ExceptionHandler(DuplicateResourceException.class)
//    public ResponseEntity<ApiResponse<Void>> handleDuplicate( DuplicateResourceException ex) {
//
//        return ResponseEntity.status(HttpStatus.CONFLICT)
//                .body(ApiResponse.<Void>builder()
//                        .success(false)
//                        .message(ex.getMessage())
//                        .build());
//    }


    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(MethodArgumentNotValidException ex) {

        Map<String, String> errors = new LinkedHashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.putIfAbsent(
                        error.getField(),
                        error.getDefaultMessage()
                )
        );

        ApiResponse<Map<String, String>> response = ApiResponse.<Map<String, String>>builder()
                        .success(false)
                        .message("Validation failed")
                        .data(errors)
                        .build();

        return ResponseEntity.badRequest().body(response);
    }

//    @ExceptionHandler(DataIntegrityViolationException.class)
//    public ResponseEntity<ApiResponse<Void>> handleDatabaseConflict(
//            DataIntegrityViolationException ex) {
//
//        return ResponseEntity.status(HttpStatus.CONFLICT)
//                .body(ApiResponse.<Void>builder()
//                        .success(false)
//                        .message("A resource with these details already exists")
//                        .build());
//    }



//    @ExceptionHandler(Exception.class)
//    public ResponseEntity<ApiResponse<Void>> handleGeneral(
//            Exception ex) {
//
//        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                .body(ApiResponse.<Void>builder()
//                        .success(false)
//                        .message("Something went wrong. Please try again.")
//                        .build());
//    }
}
