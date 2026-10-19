package br.com.avantech.rotapedido.order.application;

import br.com.avantech.rotapedido.order.domain.DeliveryOrder;
import br.com.avantech.rotapedido.order.domain.OrderException;
import br.com.avantech.rotapedido.order.domain.OrderItem;
import br.com.avantech.rotapedido.order.domain.OrderStatus;
import java.time.Clock;
import java.util.List;
import java.util.UUID;

public final class OrderService {
    private final OrderRepository orders;
    private final Clock clock;

    public OrderService(OrderRepository orders, Clock clock) {
        this.orders = orders;
        this.clock = clock;
    }

    public DeliveryOrder create(String customer, List<OrderItem> items, String address) {
        var now = clock.instant();
        return orders.insert(
                new DeliveryOrder(
                        UUID.randomUUID(),
                        customer,
                        items,
                        address,
                        OrderStatus.RECEBIDO,
                        now,
                        now,
                        0));
    }

    public List<DeliveryOrder> list() {
        return orders.list();
    }

    public DeliveryOrder find(UUID id) {
        return orders.find(id)
                .orElseThrow(() -> new OrderException(OrderException.Reason.NOT_FOUND));
    }

    public DeliveryOrder changeStatus(UUID id, OrderStatus status, long version) {
        var current = find(id);
        if (current.version() != version) throw new OrderException(OrderException.Reason.CONFLICT);
        return orders.update(current.changeStatus(status, clock.instant()), version);
    }
}
