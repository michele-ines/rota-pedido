package br.com.avantech.rotapedido.order.infrastructure;

import br.com.avantech.rotapedido.order.domain.DeliveryOrder;
import br.com.avantech.rotapedido.order.domain.OrderStatus;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "delivery_orders")
class OrderEntity {
    @Id private UUID id;

    @Column(nullable = false, length = 100)
    private String customer;

    @Column(name = "delivery_address", nullable = false, length = 500)
    private String deliveryAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OrderStatus status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version private long version;

    @ElementCollection
    @CollectionTable(name = "order_items", joinColumns = @JoinColumn(name = "order_id"))
    @OrderColumn(name = "item_index")
    private List<OrderItemEntity> items;

    protected OrderEntity() {}

    OrderEntity(DeliveryOrder order) {
        id = order.id();
        customer = order.customer();
        deliveryAddress = order.deliveryAddress();
        status = order.status();
        createdAt = order.createdAt();
        updatedAt = order.updatedAt();
        items = order.items().stream().map(OrderItemEntity::new).toList();
    }

    void apply(DeliveryOrder order, long expectedVersion) {
        if (version != expectedVersion)
            throw new br.com.avantech.rotapedido.order.domain.OrderException(
                    br.com.avantech.rotapedido.order.domain.OrderException.Reason.CONFLICT);
        status = order.status();
        updatedAt = order.updatedAt();
    }

    DeliveryOrder toDomain() {
        return new DeliveryOrder(
                id,
                customer,
                items.stream().map(OrderItemEntity::toDomain).toList(),
                deliveryAddress,
                status,
                createdAt,
                updatedAt,
                version);
    }
}
