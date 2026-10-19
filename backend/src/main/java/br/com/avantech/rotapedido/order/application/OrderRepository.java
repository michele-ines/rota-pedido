package br.com.avantech.rotapedido.order.application;

import br.com.avantech.rotapedido.order.domain.DeliveryOrder;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository {
    DeliveryOrder insert(DeliveryOrder order);

    List<DeliveryOrder> list();

    Optional<DeliveryOrder> find(UUID id);

    DeliveryOrder update(DeliveryOrder order, long expectedVersion);
}
