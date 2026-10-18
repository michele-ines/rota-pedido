package br.com.avantech.rotapedido.auth.infrastructure;

import br.com.avantech.rotapedido.auth.application.AuthException;
import br.com.avantech.rotapedido.auth.application.UserRepository;
import br.com.avantech.rotapedido.auth.domain.UserAccount;
import java.util.Optional;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
class JpaUserRepository implements UserRepository {
    private final SpringDataUsers users;

    JpaUserRepository(SpringDataUsers users) {
        this.users = users;
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UserAccount> findByEmail(String email) {
        return users.findByEmail(email).map(UserEntity::toDomain);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UserAccount> findById(UUID id) {
        return users.findById(id).map(UserEntity::toDomain);
    }

    @Override
    @Transactional
    public UserAccount save(UserAccount user) {
        try {
            return users.saveAndFlush(new UserEntity(user)).toDomain();
        } catch (DataIntegrityViolationException exception) {
            throw new AuthException(AuthException.Reason.EMAIL_IN_USE);
        }
    }
}
