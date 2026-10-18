package br.com.avantech.rotapedido.auth.application;

import br.com.avantech.rotapedido.auth.domain.UserAccount;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository {
    Optional<UserAccount> findByEmail(String email);

    Optional<UserAccount> findById(UUID id);

    UserAccount save(UserAccount user);
}
