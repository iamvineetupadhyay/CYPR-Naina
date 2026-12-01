package com.breach.engine.service;

import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class RateLimitingServiceTest {

    @Test
    void getQuotaStatusDoesNotConsumeQuota() {
        RateLimitingService service = new RateLimitingService();
        Map<String, Object> first = service.getQuotaStatus("alice@cypr.sec", "XPOSEDORNOT");
        Map<String, Object> second = service.getQuotaStatus("alice@cypr.sec", "XPOSEDORNOT");

        assertEquals(true, first.get("allowed"));
        assertEquals(0, first.get("usedQuota"));
        assertEquals(10, first.get("remainingQuota"));
        assertEquals(0, second.get("usedQuota"));
        assertEquals(10, second.get("remainingQuota"));
    }

    @Test
    void xposedOrNotEnforcesTenRequestsPerMinute() {
        RateLimitingService service = new RateLimitingService();
        for (int i = 0; i < 10; i++) {
            Map<String, Object> status = service.checkAndConsumeQuota("bob@cypr.sec", "XPOSEDORNOT");
            assertEquals(true, status.get("allowed"));
            assertEquals(i + 1, status.get("usedQuota"));
        }

        Map<String, Object> exceeded = service.checkAndConsumeQuota("bob@cypr.sec", "XPOSEDORNOT");
        assertEquals(false, exceeded.get("allowed"));
        assertEquals(10, exceeded.get("usedQuota"));
        assertEquals(0, exceeded.get("remainingQuota"));
    }

    @Test
    void localAndHibpModesDoNotConsumeXonQuota() {
        RateLimitingService service = new RateLimitingService();

        Map<String, Object> local = service.checkAndConsumeQuota("carol@cypr.sec", "LOCAL");
        assertEquals(true, local.get("allowed"));
        assertEquals("UNLIMITED", local.get("maxLimit"));

        Map<String, Object> hibp = service.checkAndConsumeQuota("carol@cypr.sec", "HIBP_HIGH_CAPACITY");
        assertEquals(true, hibp.get("allowed"));
        assertEquals("UNLIMITED", hibp.get("maxLimit"));

        Map<String, Object> xonStatus = service.getQuotaStatus("carol@cypr.sec", "XPOSEDORNOT");
        assertEquals(0, xonStatus.get("usedQuota"));
        assertEquals(10, xonStatus.get("remainingQuota"));
    }
}
