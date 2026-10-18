package br.com.avantech.rotapedido.auth.presentation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.avantech.rotapedido.auth.application.UserRepository;
import jakarta.servlet.http.Cookie;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTests {
    private static final String PASSWORD = "Senha de teste 123!";
    private static final AtomicInteger CLIENTS = new AtomicInteger();
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    private String address;

    @BeforeEach
    void newClient() {
        address = "198.51.100." + CLIENTS.incrementAndGet();
    }

    @Test
    void registersHashesNormalizesAndDoesNotAutomaticallyLogIn() throws Exception {
        var client = csrf();
        String email = email();
        var result = register(client, "  Ana Silva  ", email.toUpperCase(), PASSWORD);
        assertThat(result.getResponse().getStatus()).isEqualTo(201);
        var body = json.readTree(result.getResponse().getContentAsString());
        assertThat(body.get("name").asString()).isEqualTo("Ana Silva");
        assertThat(body.get("email").asString()).isEqualTo(email);
        assertThat(body.has("password")).isFalse();
        assertThat(body.has("passwordHash")).isFalse();
        var persisted = users.findByEmail(email).orElseThrow();
        assertThat(persisted.passwordHash()).startsWith("$2a$12$").isNotEqualTo(PASSWORD);
        assertThat(new BCryptPasswordEncoder().matches(PASSWORD, persisted.passwordHash()))
                .isTrue();
        mvc.perform(get("/api/auth/me").session(client.session()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsDuplicateEmailIgnoringCase() throws Exception {
        var client = csrf();
        String email = email();
        register(client, "Ana Silva", email, PASSWORD);
        var duplicate = register(client, "Outra Pessoa", email.toUpperCase(), PASSWORD);
        assertThat(duplicate.getResponse().getStatus()).isEqualTo(409);
        assertThat(duplicate.getResponse().getContentAsString())
                .doesNotContain("passwordHash", PASSWORD, "app_users", "INSERT");
    }

    @Test
    void rotatesSessionPersistsIdentityAndRefreshesCsrfAfterLogin() throws Exception {
        var client = csrf();
        String email = email();
        register(client, "Ana Silva", email, PASSWORD);
        String oldId = client.session().getId();
        var login = login(client, email.toUpperCase(), PASSWORD);
        assertThat(login.getResponse().getStatus()).isEqualTo(200);
        assertThat(client.session().getId()).isNotEqualTo(oldId);
        mvc.perform(get("/api/auth/me").session(client.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
        mvc.perform(
                        post("/api/auth/logout")
                                .session(client.session())
                                .header(client.header(), client.token()))
                .andExpect(status().isForbidden());
        var refreshed = csrf(client.session());
        mvc.perform(
                        post("/api/auth/logout")
                                .session(refreshed.session())
                                .header(refreshed.header(), refreshed.token()))
                .andExpect(status().isNoContent());
        assertThat(client.session().isInvalid()).isTrue();
        mvc.perform(get("/api/auth/me").cookie(new Cookie("JSESSIONID", oldId)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPasswordAndUnknownEmailHaveSamePublicResponse() throws Exception {
        var client = csrf();
        String email = email();
        register(client, "Ana Silva", email, PASSWORD);
        var wrongPassword = login(client, email, "Senha incorreta 123");
        var unknownAccount = login(client, email(), "Senha incorreta 123");
        assertThat(wrongPassword.getResponse().getStatus()).isEqualTo(401);
        assertThat(unknownAccount.getResponse().getStatus()).isEqualTo(401);
        assertThat(wrongPassword.getResponse().getContentAsString())
                .isEqualTo(unknownAccount.getResponse().getContentAsString());
        mvc.perform(get("/api/auth/me").session(client.session()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsInvalidBodiesWithoutLeakingTheirValues() throws Exception {
        var client = csrf();
        mvc.perform(
                        authPost(
                                "/api/auth/register",
                                client,
                                Map.of("name", "A", "email", "invalido", "password", "segredo")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.password").exists());
        mvc.perform(
                        authPost(
                                "/api/auth/register",
                                client,
                                Map.of(
                                        "name",
                                        "Ana Silva",
                                        "email",
                                        email(),
                                        "password",
                                        PASSWORD,
                                        "admin",
                                        true)))
                .andExpect(status().isBadRequest());
        mvc.perform(
                        post("/api/auth/login")
                                .session(client.session())
                                .header(client.header(), client.token())
                                .contentType("application/json")
                                .content("{invalid"))
                .andExpect(status().isBadRequest());
        mvc.perform(
                        authPost(
                                "/api/auth/register",
                                client,
                                Map.of("name", "   ", "email", email(), "password", PASSWORD)))
                .andExpect(status().isBadRequest());
        mvc.perform(
                        authPost(
                                "/api/auth/register",
                                client,
                                Map.of(
                                        "name",
                                        "Ana Silva",
                                        "email",
                                        email(),
                                        "password",
                                        "á".repeat(37))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void requiresCsrfForRegistrationLoginAndLogout() throws Exception {
        for (String endpoint : new String[] {"register", "login", "logout"}) {
            mvc.perform(post("/api/auth/" + endpoint).contentType("application/json").content("{}"))
                    .andExpect(status().isForbidden());
        }
    }

    @Test
    void throttlesRepeatedLoginAttemptsWithoutTrustingForwardedFor() throws Exception {
        var client = csrf();
        for (int i = 0; i < 10; i++) {
            mvc.perform(
                            authPost(
                                            "/api/auth/login",
                                            client,
                                            Map.of("email", email(), "password", "incorrect"))
                                    .header("X-Forwarded-For", "203.0.113." + i))
                    .andExpect(status().isUnauthorized());
        }
        mvc.perform(
                        authPost(
                                "/api/auth/login",
                                client,
                                Map.of("email", email(), "password", "incorrect")))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.status").value(429));
    }

    @Test
    void getLogoutDoesNotEndASession() throws Exception {
        var client = csrf();
        String email = email();
        register(client, "Ana Silva", email, PASSWORD);
        login(client, email, PASSWORD);
        mvc.perform(get("/api/auth/logout").session(client.session()))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/auth/me").session(client.session())).andExpect(status().isOk());
    }

    @Test
    void requestsWithoutCsrfDoNotExhaustLoginQuota() throws Exception {
        var client = csrf();
        for (int i = 0; i < 12; i++) {
            mvc.perform(
                            post("/api/auth/login")
                                    .with(
                                            request -> {
                                                request.setRemoteAddr(address);
                                                return request;
                                            })
                                    .contentType("application/json")
                                    .content("{}"))
                    .andExpect(status().isForbidden());
        }
        mvc.perform(
                        authPost(
                                "/api/auth/login",
                                client,
                                Map.of("email", email(), "password", "incorrect")))
                .andExpect(status().isUnauthorized());
    }

    private String email() {
        return UUID.randomUUID() + "@example.com";
    }

    private Client csrf() throws Exception {
        return csrf(null);
    }

    private Client csrf(MockHttpSession session) throws Exception {
        var request = get("/api/auth/csrf");
        if (session != null) request.session(session);
        var result = mvc.perform(request).andExpect(status().isOk()).andReturn();
        var body = json.readTree(result.getResponse().getContentAsString());
        return new Client(
                (MockHttpSession) result.getRequest().getSession(),
                body.get("headerName").asString(),
                body.get("token").asString());
    }

    private MvcResult register(Client client, String name, String email, String password)
            throws Exception {
        return mvc.perform(
                        authPost(
                                "/api/auth/register",
                                client,
                                Map.of("name", name, "email", email, "password", password)))
                .andReturn();
    }

    private MvcResult login(Client client, String email, String password) throws Exception {
        return mvc.perform(
                        authPost(
                                "/api/auth/login",
                                client,
                                Map.of("email", email, "password", password)))
                .andReturn();
    }

    private MockHttpServletRequestBuilder authPost(
            String path, Client client, Map<String, ?> payload) {
        return post(path)
                .session(client.session())
                .header(client.header(), client.token())
                .with(
                        request -> {
                            request.setRemoteAddr(address);
                            return request;
                        })
                .contentType("application/json")
                .content(json.writeValueAsString(payload));
    }

    private record Client(MockHttpSession session, String header, String token) {}
}
