package br.com.avantech.rotapedido.order.infrastructure;

import br.com.avantech.rotapedido.order.application.OrderRepository;
import br.com.avantech.rotapedido.order.application.OrderService;
import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class OrderConfiguration {
    @Bean
    OrderService orderService(OrderRepository orders) {
        return new OrderService(orders, Clock.systemUTC());
    }
}
