package br.com.avantech.rotapedido.order.presentation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrderControllerTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private Map<String, Object> valid() {
        return Map.of(
                "customer",
                "Cliente " + UUID.randomUUID(),
                "deliveryAddress",
                "Rua de Teste, 123",
                "items",
                List.of(
                        Map.of("description", "Pizza", "quantity", 2),
                        Map.of("description", "Suco", "quantity", 1)));
    }

    private JsonNode create() throws Exception {
        var result =
                mvc.perform(
                                post("/api/orders")
                                        .with(user("operator"))
                                        .with(csrf())
                                        .contentType("application/json")
                                        .content(json.writeValueAsString(valid())))
                        .andExpect(status().isCreated())
                        .andReturn();
        assertThat(result.getResponse().getHeader("Location")).startsWith("/api/orders/");
        return json.readTree(result.getResponse().getContentAsString());
    }

    @Test
    void createsListsAndReadsPersistedOrder() throws Exception {
        var order = create();
        String id = order.get("id").asString();
        mvc.perform(get("/api/orders/" + id).with(user("another-operator")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RECEBIDO"))
                .andExpect(jsonPath("$.items[0].description").value("Pizza"))
                .andExpect(jsonPath("$.items[1].quantity").value(1));
        var result =
                mvc.perform(get("/api/orders").with(user("operator")))
                        .andExpect(status().isOk())
                        .andReturn();
        assertThat(json.readTree(result.getResponse().getContentAsString()).toString())
                .contains(id);
    }

    @Test
    void progressesToDeliveryAndRefusesTerminalTransitions() throws Exception {
        var order = create();
        String id = order.get("id").asString();
        long version = order.get("version").asLong();
        for (String next : List.of("EM_PREPARO", "SAIU_PARA_ENTREGA", "ENTREGUE")) {
            var result =
                    mvc.perform(
                                    patch("/api/orders/" + id + "/status")
                                            .with(user("operator"))
                                            .with(csrf())
                                            .contentType("application/json")
                                            .content(
                                                    json.writeValueAsString(
                                                            Map.of(
                                                                    "status", next, "version",
                                                                    version))))
                            .andExpect(status().isOk())
                            .andExpect(jsonPath("$.status").value(next))
                            .andReturn();
            version =
                    json.readTree(result.getResponse().getContentAsString())
                            .get("version")
                            .asLong();
        }
        mvc.perform(
                        patch("/api/orders/" + id + "/status")
                                .with(user("operator"))
                                .with(csrf())
                                .contentType("application/json")
                                .content(
                                        json.writeValueAsString(
                                                Map.of("status", "CANCELADO", "version", version))))
                .andExpect(status().isConflict());
    }

    @Test
    void rejectsSkippingStepsAndStaleUpdates() throws Exception {
        var created = create();
        String id = created.get("id").asString();
        long initialVersion = created.get("version").asLong();
        mvc.perform(
                        patch("/api/orders/" + id + "/status")
                                .with(user("operator"))
                                .with(csrf())
                                .contentType("application/json")
                                .content(
                                        json.writeValueAsString(
                                                Map.of(
                                                        "status",
                                                        "ENTREGUE",
                                                        "version",
                                                        initialVersion))))
                .andExpect(status().isConflict());
        mvc.perform(
                        patch("/api/orders/" + id + "/status")
                                .with(user("operator"))
                                .with(csrf())
                                .contentType("application/json")
                                .content(
                                        json.writeValueAsString(
                                                Map.of(
                                                        "status",
                                                        "CANCELADO",
                                                        "version",
                                                        initialVersion))))
                .andExpect(status().isOk());
        mvc.perform(
                        patch("/api/orders/" + id + "/status")
                                .with(user("operator"))
                                .with(csrf())
                                .contentType("application/json")
                                .content(
                                        json.writeValueAsString(
                                                Map.of(
                                                        "status",
                                                        "EM_PREPARO",
                                                        "version",
                                                        initialVersion))))
                .andExpect(status().isConflict());
    }

    @Test
    void validatesPayloadsAndIdentifiers() throws Exception {
        mvc.perform(
                        post("/api/orders")
                                .with(user("operator"))
                                .with(csrf())
                                .contentType("application/json")
                                .content(
                                        "{\"customer\":\"A\",\"items\":[],\"deliveryAddress\":\"\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(
                        post("/api/orders")
                                .with(user("operator"))
                                .with(csrf())
                                .contentType("application/json")
                                .content(
                                        "{\"customer\":\"Ana\",\"items\":[null],\"deliveryAddress\":\"Rua teste\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/orders/" + UUID.randomUUID()).with(user("operator")))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/orders/invalid").with(user("operator")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsFractionalQuantities() throws Exception {
        mvc.perform(
                        post("/api/orders")
                                .with(user("operator"))
                                .with(csrf())
                                .contentType("application/json")
                                .content(
                                        "{\"customer\":\"Ana Silva\",\"items\":[{\"description\":\"Pizza\",\"quantity\":1.5}],\"deliveryAddress\":\"Rua Teste 123\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void forbidsAnonymousAndMissingCsrf() throws Exception {
        mvc.perform(get("/api/orders")).andExpect(status().isUnauthorized());
        mvc.perform(
                        post("/api/orders")
                                .with(user("operator"))
                                .contentType("application/json")
                                .content(json.writeValueAsString(valid())))
                .andExpect(status().isForbidden());
        mvc.perform(
                        post("/api/orders")
                                .with(csrf())
                                .contentType("application/json")
                                .content(json.writeValueAsString(valid())))
                .andExpect(status().isUnauthorized());
    }
}
