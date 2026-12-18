package com.portfolio.rag.controller;

import com.portfolio.rag.provider.ProviderExceptions.ApiKeyException;
import com.portfolio.rag.provider.ProviderExceptions.ProviderUnavailableException;
import com.portfolio.rag.provider.ProviderExceptions.UnknownProviderException;
import dev.langchain4j.exception.AuthenticationException;
import dev.langchain4j.exception.LangChain4jException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.net.ConnectException;
import java.util.Map;

/** Turns every failure into the {@code {"error": "..."}} shape the UI reads. */
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<Object> badRequest(IllegalArgumentException e) {
        return error(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(UnknownProviderException.class)
    ResponseEntity<Object> unknownProvider(UnknownProviderException e) {
        return error(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(ApiKeyException.class)
    ResponseEntity<Object> badKey(ApiKeyException e) {
        return error(HttpStatus.UNAUTHORIZED, e.getMessage());
    }

    @ExceptionHandler(ProviderUnavailableException.class)
    ResponseEntity<Object> providerUnavailable(ProviderUnavailableException e) {
        return error(HttpStatus.SERVICE_UNAVAILABLE, e.getMessage());
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<Object> unexpected(Exception e) {
        if (hasCause(e, AuthenticationException.class)) {
            return error(HttpStatus.UNAUTHORIZED, "The provider rejected the API key.");
        }
        log.error("Request failed", e);
        if (isModelFailure(e)) {
            return error(HttpStatus.SERVICE_UNAVAILABLE,
                    "The model provider could not be reached or failed. Check that Ollama is running and the model is pulled.");
        }
        return error(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error. See the server log.");
    }

    /** Spring's own errors (bad JSON, upload too large, ...) keep their status code. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception e, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return ResponseEntity.status(status).headers(headers).body(Map.of("error", String.valueOf(e.getMessage())));
    }

    private static boolean hasCause(Throwable e, Class<? extends Throwable> type) {
        for (Throwable cause = e; cause != null; cause = cause.getCause()) {
            if (type.isInstance(cause)) {
                return true;
            }
        }
        return false;
    }

    private static boolean isModelFailure(Throwable e) {
        for (Throwable cause = e; cause != null; cause = cause.getCause()) {
            if (cause instanceof LangChain4jException || cause instanceof ConnectException) {
                return true;
            }
        }
        return false;
    }

    private static ResponseEntity<Object> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("error", message));
    }
}
