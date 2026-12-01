package com.breach.engine.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class FreeSecurityApiServiceTest {

    @Test
    void cleanDomainNameStripsProtocolWwwPathAndPort() {
        FreeSecurityApiService service = new FreeSecurityApiService();
        assertEquals("example.com", service.cleanDomainName("https://www.example.com/login"));
        assertEquals("github.com", service.cleanDomainName("http://github.com:8443/org"));
        assertEquals("adobe.com", service.cleanDomainName("  ADOBE.COM  "));
        assertEquals("", service.cleanDomainName(null));
    }

    @Test
    void calculatePasswordEntropyReflectsPoolSizeAndLength() {
        FreeSecurityApiService service = new FreeSecurityApiService();
        double weak = service.calculatePasswordEntropy("abc");
        double strong = service.calculatePasswordEntropy("Str0ng!Pass#2026");

        assertTrue(weak < 20.0);
        assertTrue(strong > 90.0);
        assertEquals(0.0, service.calculatePasswordEntropy(""));
    }
}
