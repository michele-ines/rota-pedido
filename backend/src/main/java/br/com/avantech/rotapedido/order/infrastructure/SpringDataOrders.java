package br.com.avantech.rotapedido.order.infrastructure;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface SpringDataOrders extends JpaRepository<OrderEntity, UUID> {
    @EntityGraph(attributePaths = "items")
    List<OrderEntity> findAllByOrderByCreatedAtDescIdDesc();
}
