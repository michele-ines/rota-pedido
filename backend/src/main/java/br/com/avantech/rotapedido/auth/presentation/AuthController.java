package br.com.avantech.rotapedido.auth.presentation;

import br.com.avantech.rotapedido.auth.application.AuthException;
import br.com.avantech.rotapedido.auth.application.AuthService;
import br.com.avantech.rotapedido.auth.application.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
class AuthController {
    private final AuthService auth;
    private final UserRepository users;
    private final SecurityContextRepository contexts;
    private final CsrfTokenRepository csrfTokens;

    AuthController(
            AuthService auth,
            UserRepository users,
            SecurityContextRepository contexts,
            CsrfTokenRepository csrfTokens) {
        this.auth = auth;
        this.users = users;
        this.contexts = contexts;
        this.csrfTokens = csrfTokens;
    }

    @GetMapping("/csrf")
    CsrfResponse csrf(CsrfToken token) {
        return new CsrfResponse(token.getHeaderName(), token.getToken());
    }

    @PostMapping(value = "/register", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return UserResponse.from(
                auth.register(request.name(), request.email(), request.password()));
    }

    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    UserResponse login(
            @Valid @RequestBody LoginRequest payload,
            HttpServletRequest request,
            HttpServletResponse response) {
        var user = auth.login(payload.email(), payload.password());
        request.getSession();
        request.changeSessionId();
        var authentication =
                UsernamePasswordAuthenticationToken.authenticated(
                        user.id().toString(), null, List.of());
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        contexts.saveContext(context, request, response);
        csrfTokens.saveToken(null, request, response);
        return UserResponse.from(user);
    }

    @GetMapping("/me")
    UserResponse currentUser(Principal principal) {
        var id = UUID.fromString(principal.getName());
        return users.findById(id)
                .map(UserResponse::from)
                .orElseThrow(() -> new AuthException(AuthException.Reason.INVALID_CREDENTIALS));
    }

    record CsrfResponse(String headerName, String token) {}
}
