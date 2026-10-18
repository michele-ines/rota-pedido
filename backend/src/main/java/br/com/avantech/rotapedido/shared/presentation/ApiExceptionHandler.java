package br.com.avantech.rotapedido.shared.presentation;

import br.com.avantech.rotapedido.auth.application.AuthException;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
class ApiExceptionHandler {
    @ExceptionHandler(AuthException.class)
    ProblemDetail auth(AuthException exception) {
        var status =
                switch (exception.reason()) {
                    case VALIDATION -> HttpStatus.BAD_REQUEST;
                    case EMAIL_IN_USE -> HttpStatus.CONFLICT;
                    case INVALID_CREDENTIALS -> HttpStatus.UNAUTHORIZED;
                };
        return ProblemDetail.forStatusAndDetail(status, exception.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail validation(MethodArgumentNotValidException exception) {
        Map<String, String> fields = new TreeMap<>();
        exception
                .getBindingResult()
                .getFieldErrors()
                .forEach(error -> fields.put(error.getField(), "Verifique este campo."));
        var problem =
                ProblemDetail.forStatusAndDetail(
                        HttpStatus.BAD_REQUEST, "Verifique os dados informados.");
        problem.setProperty("fields", fields);
        return problem;
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ProblemDetail malformedBody() {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "Corpo da solicitação inválido.");
    }
}
