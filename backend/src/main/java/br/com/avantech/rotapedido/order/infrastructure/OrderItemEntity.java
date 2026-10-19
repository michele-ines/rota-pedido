package br.com.avantech.rotapedido.order.infrastructure;

import br.com.avantech.rotapedido.order.domain.OrderItem;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
class OrderItemEntity {
    @Column(nullable = false, length = 150)
    private String description;

    @Column(nullable = false)
    private int quantity;

    protected OrderItemEntity() {}

    OrderItemEntity(OrderItem item) {
        description = item.description();
        quantity = item.quantity();
    }

    OrderItem toDomain() {
        return new OrderItem(description, quantity);
    }
}
