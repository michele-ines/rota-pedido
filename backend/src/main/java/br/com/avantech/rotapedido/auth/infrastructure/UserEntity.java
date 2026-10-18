package br.com.avantech.rotapedido.auth.infrastructure;

import br.com.avantech.rotapedido.auth.domain.UserAccount;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "app_users")
class UserEntity {
    @Id private UUID id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    protected UserEntity() {}

    UserEntity(UserAccount user) {
        id = user.id();
        name = user.name();
        email = user.email();
        passwordHash = user.passwordHash();
    }

    UserAccount toDomain() {
        return new UserAccount(id, name, email, passwordHash);
    }
}
