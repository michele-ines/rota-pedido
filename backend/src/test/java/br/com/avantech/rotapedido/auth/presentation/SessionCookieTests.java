package br.com.avantech.rotapedido.auth.presentation;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.HttpCookie;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class SessionCookieTests {
    @LocalServerPort int port;
    @Autowired ObjectMapper json;

    @Test
    void realServerSetsSecureHttpOnlySameSiteCookieWithoutUrlRewriting() throws Exception {
        try (var client = HttpClient.newHttpClient()) {
            var response =
                    client.send(
                            HttpRequest.newBuilder(
                                            URI.create(
                                                    "http://127.0.0.1:" + port + "/api/auth/csrf"))
                                    .GET()
                                    .build(),
                            HttpResponse.BodyHandlers.ofString());
            assertThat(response.statusCode()).isEqualTo(200);
            String cookie = response.headers().firstValue("set-cookie").orElseThrow();
            assertThat(cookie).contains("JSESSIONID=", "HttpOnly", "Secure", "SameSite=Lax");
            assertThat(response.body()).doesNotContain(";jsessionid", "password");
        }
    }

    @Test
    void realHttpClientCanRegisterLoginRefreshCsrfAndLogout() throws Exception {
        try (var client = HttpClient.newHttpClient()) {
            String base = "http://127.0.0.1:" + port;
            var csrf =
                    client.send(
                            HttpRequest.newBuilder(URI.create(base + "/api/auth/csrf"))
                                    .GET()
                                    .build(),
                            HttpResponse.BodyHandlers.ofString());
            String cookie = csrf.headers().firstValue("set-cookie").orElseThrow().split(";")[0];
            var token = json.readTree(csrf.body());
            String email = UUID.randomUUID() + "@example.com";
            String password = "Senha de teste 456!";
            var registration =
                    client.send(
                            request(
                                    base + "/api/auth/register",
                                    cookie,
                                    token.get("token").asString(),
                                    json.writeValueAsString(
                                            Map.of(
                                                    "name",
                                                    "Maria Silva",
                                                    "email",
                                                    email,
                                                    "password",
                                                    password))),
                            HttpResponse.BodyHandlers.ofString());
            assertThat(registration.statusCode()).isEqualTo(201);
            var login =
                    client.send(
                            request(
                                    base + "/api/auth/login",
                                    cookie,
                                    token.get("token").asString(),
                                    json.writeValueAsString(
                                            Map.of("email", email, "password", password))),
                            HttpResponse.BodyHandlers.ofString());
            assertThat(login.statusCode()).isEqualTo(200);
            String authenticatedCookie =
                    login.headers().firstValue("set-cookie").orElseThrow().split(";")[0];
            assertThat(authenticatedCookie).isNotEqualTo(cookie);
            var me =
                    client.send(
                            HttpRequest.newBuilder(URI.create(base + "/api/auth/me"))
                                    .header("Cookie", authenticatedCookie)
                                    .GET()
                                    .build(),
                            HttpResponse.BodyHandlers.ofString());
            assertThat(me.statusCode()).isEqualTo(200);
            assertThat(me.body()).contains(email).doesNotContain("password");
            var staleCsrf =
                    client.send(
                            request(
                                    base + "/api/auth/logout",
                                    authenticatedCookie,
                                    token.get("token").asString(),
                                    "{}"),
                            HttpResponse.BodyHandlers.ofString());
            assertThat(staleCsrf.statusCode()).isEqualTo(403);
            var refresh =
                    client.send(
                            HttpRequest.newBuilder(URI.create(base + "/api/auth/csrf"))
                                    .header("Cookie", authenticatedCookie)
                                    .GET()
                                    .build(),
                            HttpResponse.BodyHandlers.ofString());
            String newToken = json.readTree(refresh.body()).get("token").asString();
            var logout =
                    client.send(
                            request(base + "/api/auth/logout", authenticatedCookie, newToken, "{}"),
                            HttpResponse.BodyHandlers.ofString());
            assertThat(logout.statusCode()).isEqualTo(204);
            var clearedCookie =
                    HttpCookie.parse(logout.headers().firstValue("set-cookie").orElseThrow())
                            .getFirst();
            assertThat(clearedCookie.getValue()).isEmpty();
            assertThat(clearedCookie.getMaxAge()).isZero();
            var afterLogout =
                    client.send(
                            HttpRequest.newBuilder(URI.create(base + "/api/auth/me"))
                                    .header("Cookie", authenticatedCookie)
                                    .GET()
                                    .build(),
                            HttpResponse.BodyHandlers.ofString());
            assertThat(afterLogout.statusCode()).isEqualTo(401);
        }
    }

    private HttpRequest request(String uri, String cookie, String csrf, String body) {
        return HttpRequest.newBuilder(URI.create(uri))
                .header("Cookie", cookie)
                .header("X-CSRF-TOKEN", csrf)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
    }
}
