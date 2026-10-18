package br.com.avantech.rotapedido.shared.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Clock;
import org.junit.jupiter.api.Test;

class AuthRateLimiterTests {
    @Test
    void isolatesClientsAndAllowsAttemptsAgainAfterTheWindow() {
        var clock = mock(Clock.class);
        when(clock.millis()).thenReturn(60_000L);
        var limiter = new AuthRateLimiter(clock);
        assertThat(limiter.allow("client-a", 2)).isTrue();
        assertThat(limiter.allow("client-a", 2)).isTrue();
        assertThat(limiter.allow("client-a", 2)).isFalse();
        assertThat(limiter.allow("client-b", 2)).isTrue();
        when(clock.millis()).thenReturn(120_000L);
        assertThat(limiter.allow("client-a", 2)).isTrue();
    }

    @Test
    void boundsMemoryWithoutDiscardingActiveLimits() {
        var clock = mock(Clock.class);
        when(clock.millis()).thenReturn(60_000L);
        var limiter = new AuthRateLimiter(clock);
        for (int i = 0; i < 10_000; i++) assertThat(limiter.allow("client-" + i, 1)).isTrue();
        assertThat(limiter.allow("another-client", 1)).isFalse();
        assertThat(limiter.allow("client-0", 1)).isFalse();
        when(clock.millis()).thenReturn(120_000L);
        assertThat(limiter.allow("another-client", 1)).isTrue();
    }
}
