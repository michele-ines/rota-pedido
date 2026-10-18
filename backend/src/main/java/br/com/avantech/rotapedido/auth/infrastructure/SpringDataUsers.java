package br.com.avantech.rotapedido.auth.infrastructure;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface SpringDataUsers extends JpaRepository<UserEntity, UUID> {
    Optional<UserEntity> findByEmail(String email);
}
