package br.com.avantech.rotapedido.auth.presentation;

import br.com.avantech.rotapedido.auth.domain.UserAccount;
import java.util.UUID;

record UserResponse(UUID id, String name, String email) {
    static UserResponse from(UserAccount user) {
        return new UserResponse(user.id(), user.name(), user.email());
    }
}
