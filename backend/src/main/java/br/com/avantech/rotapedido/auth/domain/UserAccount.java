package br.com.avantech.rotapedido.auth.domain;

import java.util.Objects;
import java.util.UUID;

public record UserAccount(UUID id, String name, String email, String passwordHash) {
    public UserAccount {
        Objects.requireNonNull(id);
        Objects.requireNonNull(name);
        Objects.requireNonNull(email);
        Objects.requireNonNull(passwordHash);
    }

    @Override
    public String toString() {
        return "UserAccount[id=" + id + "]";
    }
}
