package br.com.avantech.rotapedido.order.domain;

public enum OrderStatus {
    RECEBIDO,
    EM_PREPARO,
    SAIU_PARA_ENTREGA,
    ENTREGUE,
    CANCELADO;

    public boolean canChangeTo(OrderStatus next) {
        if (next == this) return true;
        return switch (this) {
            case RECEBIDO -> next == EM_PREPARO || next == CANCELADO;
            case EM_PREPARO -> next == SAIU_PARA_ENTREGA || next == CANCELADO;
            case SAIU_PARA_ENTREGA -> next == ENTREGUE || next == CANCELADO;
            case ENTREGUE, CANCELADO -> false;
        };
    }
}
