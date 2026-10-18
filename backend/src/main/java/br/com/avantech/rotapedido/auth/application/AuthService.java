package br.com.avantech.rotapedido.auth.application;

import br.com.avantech.rotapedido.auth.domain.UserAccount;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

public final class AuthService {
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private final UserRepository users;
    private final PasswordHasher passwords;
    private final String dummyHash;

    public AuthService(UserRepository users, PasswordHasher passwords) {
        this.users = users;
        this.passwords = passwords;
        this.dummyHash = passwords.hash(UUID.randomUUID().toString());
    }

    public UserAccount register(String name, String email, String password) {
        String normalizedName = name == null ? "" : name.strip();
        String normalizedEmail = normalizeEmail(email);
        if (normalizedName.length() < 2
                || normalizedName.length() > 100
                || normalizedName.codePoints().anyMatch(Character::isISOControl)
                || normalizedEmail.length() > 254
                || !EMAIL.matcher(normalizedEmail).matches()
                || password == null
                || password.isBlank()
                || password.length() < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new AuthException(AuthException.Reason.VALIDATION);
        }
        if (users.findByEmail(normalizedEmail).isPresent()) {
            throw new AuthException(AuthException.Reason.EMAIL_IN_USE);
        }
        return users.save(
                new UserAccount(
                        UUID.randomUUID(),
                        normalizedName,
                        normalizedEmail,
                        passwords.hash(password)));
    }

    public UserAccount login(String email, String password) {
        var user = users.findByEmail(normalizeEmail(email));
        String hash = user.map(UserAccount::passwordHash).orElse(dummyHash);
        // Unknown accounts still run the same expensive password verification.
        boolean matches = passwords.matches(password == null ? "" : password, hash);
        if (!matches || user.isEmpty()) {
            throw new AuthException(AuthException.Reason.INVALID_CREDENTIALS);
        }
        return user.orElseThrow();
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.strip().toLowerCase(Locale.ROOT);
    }
}
