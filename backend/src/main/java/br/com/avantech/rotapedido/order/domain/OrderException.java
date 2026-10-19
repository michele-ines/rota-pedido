package br.com.avantech.rotapedido.order.domain;

public final class OrderException extends RuntimeException {
    private static final long serialVersionUID = 1L;

    public enum Reason {
        INVALID,
        NOT_FOUND,
        CONFLICT,
        TRANSITION
    }

    private final Reason reason;

    public OrderException(Reason reason) {
        super(
                switch (reason) {
                    case INVALID -> "Verifique os dados do pedido.";
                    case NOT_FOUND -> "Pedido não encontrado.";
                    case CONFLICT ->
                            "Este pedido foi atualizado. Recarregue a lista e tente novamente.";
                    case TRANSITION -> "Esta mudança de status não é permitida.";
                });
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
