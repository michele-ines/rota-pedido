package br.com.avantech.rotapedido.order.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class OrderStatusTests {
    @Test
    void enforcesEveryTransition() {
        for (OrderStatus current : OrderStatus.values()) {
            for (OrderStatus next : OrderStatus.values()) {
                boolean expected =
                        current == next
                                || current == OrderStatus.RECEBIDO
                                        && (next == OrderStatus.EM_PREPARO
                                                || next == OrderStatus.CANCELADO)
                                || current == OrderStatus.EM_PREPARO
                                        && (next == OrderStatus.SAIU_PARA_ENTREGA
                                                || next == OrderStatus.CANCELADO)
                                || current == OrderStatus.SAIU_PARA_ENTREGA
                                        && (next == OrderStatus.ENTREGUE
                                                || next == OrderStatus.CANCELADO);
                assertThat(current.canChangeTo(next))
                        .as("%s -> %s", current, next)
                        .isEqualTo(expected);
            }
        }
    }
}
