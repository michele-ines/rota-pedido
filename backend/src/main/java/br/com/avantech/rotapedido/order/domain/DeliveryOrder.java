package br.com.avantech.rotapedido.order.domain;

import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

public record DeliveryOrder(
        UUID id,
        String customer,
        List<OrderItem> items,
        String deliveryAddress,
        OrderStatus status,
        Instant createdAt,
        Instant updatedAt,
        long version) {
    public DeliveryOrder {
        Objects.requireNonNull(id);
        customer = OrderItem.checkedText(customer, 2, 100);
        deliveryAddress = OrderItem.checkedText(deliveryAddress, 5, 500);
        items = List.copyOf(items);
        if (items.isEmpty() || items.size() > 20)
            throw new OrderException(OrderException.Reason.INVALID);
        Objects.requireNonNull(status);
        Objects.requireNonNull(createdAt);
        Objects.requireNonNull(updatedAt);
    }

    public DeliveryOrder changeStatus(OrderStatus next, Instant now) {
        if (next == null || !status.canChangeTo(next))
            throw new OrderException(OrderException.Reason.TRANSITION);
        return new DeliveryOrder(
                id, customer, items, deliveryAddress, next, createdAt, now, version);
    }

    @Override
    public String toString() {
        return "DeliveryOrder[id=" + id + ", status=" + status + "]";
    }
}
