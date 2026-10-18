package br.com.avantech.rotapedido.auth.infrastructure;

import br.com.avantech.rotapedido.auth.application.AuthService;
import br.com.avantech.rotapedido.auth.application.PasswordHasher;
import br.com.avantech.rotapedido.auth.application.UserRepository;
import java.nio.charset.StandardCharsets;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration(proxyBeanMethods = false)
class AuthConfiguration {
    @Bean
    PasswordHasher passwordHasher() {
        var encoder = new BCryptPasswordEncoder(12);
        return new PasswordHasher() {
            @Override
            public String hash(String password) {
                return encoder.encode(password);
            }

            @Override
            public boolean matches(String password, String hash) {
                return password.getBytes(StandardCharsets.UTF_8).length <= 72
                        && encoder.matches(password, hash);
            }
        };
    }

    @Bean
    AuthService authService(UserRepository users, PasswordHasher passwords) {
        return new AuthService(users, passwords);
    }
}
