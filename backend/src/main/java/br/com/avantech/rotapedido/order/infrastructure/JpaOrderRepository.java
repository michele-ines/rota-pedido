package br.com.avantech.rotapedido.order.infrastructure;

import br.com.avantech.rotapedido.order.application.OrderRepository;
import br.com.avantech.rotapedido.order.domain.DeliveryOrder;
import br.com.avantech.rotapedido.order.domain.OrderException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
class JpaOrderRepository implements OrderRepository {
    private final SpringDataOrders orders;

    JpaOrderRepository(SpringDataOrders orders) {
        this.orders = orders;
    }

    @Override
    @Transactional
    public DeliveryOrder insert(DeliveryOrder order) {
        return orders.saveAndFlush(new OrderEntity(order)).toDomain();
    }

    @Override
    @Transactional(readOnly = true)
    public List<DeliveryOrder> list() {
        return orders.findAllByOrderByCreatedAtDescIdDesc().stream()
                .map(OrderEntity::toDomain)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<DeliveryOrder> find(UUID id) {
        return orders.findById(id).map(OrderEntity::toDomain);
    }

    @Override
    @Transactional
    public DeliveryOrder update(DeliveryOrder order, long expectedVersion) {
        var entity =
                orders.findById(order.id())
                        .orElseThrow(() -> new OrderException(OrderException.Reason.NOT_FOUND));
        entity.apply(order, expectedVersion);
        try {
            orders.flush();
        } catch (OptimisticLockingFailureException exception) {
            throw new OrderException(OrderException.Reason.CONFLICT);
        }
        return entity.toDomain();
    }
}
