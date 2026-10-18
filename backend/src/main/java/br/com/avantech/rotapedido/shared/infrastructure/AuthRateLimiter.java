package br.com.avantech.rotapedido.shared.infrastructure;

import java.time.Clock;
import java.util.HashMap;
import java.util.Map;

final class AuthRateLimiter {
    private static final long WINDOW_MILLIS = 60_000;
    private static final int MAX_KEYS = 10_000;
    private final Map<String, Window> windows = new HashMap<>();
    private final Clock clock;
    private long lastCleanup;

    AuthRateLimiter(Clock clock) {
        this.clock = clock;
    }

    synchronized boolean allow(String key, int limit) {
        long now = clock.millis();
        if (now - lastCleanup >= WINDOW_MILLIS) {
            windows.entrySet()
                    .removeIf(entry -> now - entry.getValue().startedAt() >= WINDOW_MILLIS);
            lastCleanup = now;
        }
        Window window = windows.get(key);
        if (window == null || now - window.startedAt() >= WINDOW_MILLIS) {
            if (window == null && windows.size() >= MAX_KEYS) return false;
            windows.put(key, new Window(now, 1));
            return true;
        }
        if (window.attempts() >= limit) return false;
        windows.put(key, new Window(window.startedAt(), window.attempts() + 1));
        return true;
    }

    private record Window(long startedAt, int attempts) {}
}
