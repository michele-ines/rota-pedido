package br.com.avantech.rotapedido.auth.application;

public final class AuthException extends RuntimeException {
    private static final long serialVersionUID = 1L;

    public enum Reason {
        VALIDATION,
        EMAIL_IN_USE,
        INVALID_CREDENTIALS
    }

    private final Reason reason;

    public AuthException(Reason reason) {
        super(
                switch (reason) {
                    case VALIDATION -> "Verifique os dados informados.";
                    case EMAIL_IN_USE -> "Não foi possível cadastrar este e-mail.";
                    case INVALID_CREDENTIALS -> "E-mail ou senha inválidos.";
                });
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
