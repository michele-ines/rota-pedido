package br.com.avantech.rotapedido.order.presentation;

import br.com.avantech.rotapedido.order.application.OrderService;
import br.com.avantech.rotapedido.order.domain.DeliveryOrder;
import br.com.avantech.rotapedido.order.domain.OrderItem;
import br.com.avantech.rotapedido.order.domain.OrderStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
class OrderController {
    private final OrderService orders;

    OrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping
    List<OrderResponse> list() {
        return orders.list().stream().map(OrderResponse::from).toList();
    }

    @GetMapping("/{id}")
    OrderResponse find(@PathVariable UUID id) {
        return OrderResponse.from(orders.find(id));
    }

    @PostMapping
    ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateRequest request) {
        var order =
                orders.create(
                        request.customer(),
                        request.items().stream()
                                .map(item -> new OrderItem(item.description(), item.quantity()))
                                .toList(),
                        request.deliveryAddress());
        return ResponseEntity.created(URI.create("/api/orders/" + order.id()))
                .body(OrderResponse.from(order));
    }

    @PatchMapping("/{id}/status")
    OrderResponse status(@PathVariable UUID id, @Valid @RequestBody StatusRequest request) {
        return OrderResponse.from(orders.changeStatus(id, request.status(), request.version()));
    }

    record ItemRequest(
            @NotBlank @Size(max = 150) String description,
            @NotNull @Min(1) @Max(99) Integer quantity) {}

    record CreateRequest(
            @NotBlank @Size(min = 2, max = 100) String customer,
            @NotNull @Size(min = 1, max = 20) List<@NotNull @Valid ItemRequest> items,
            @NotBlank @Size(min = 5, max = 500) String deliveryAddress) {}

    record StatusRequest(@NotNull OrderStatus status, @NotNull @PositiveOrZero Long version) {}

    record OrderResponse(
            UUID id,
            String customer,
            List<OrderItem> items,
            String deliveryAddress,
            OrderStatus status,
            Instant createdAt,
            Instant updatedAt,
            long version) {
        static OrderResponse from(DeliveryOrder order) {
            return new OrderResponse(
                    order.id(),
                    order.customer(),
                    order.items(),
                    order.deliveryAddress(),
                    order.status(),
                    order.createdAt(),
                    order.updatedAt(),
                    order.version());
        }
    }
}
