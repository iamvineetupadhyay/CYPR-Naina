package com.breach.engine.service;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimitingService {

    // Rate Limit Specs:
    // XposedOrNot SDK (Wider Data Set): 10 requests per minute
    // Local Engine (H2 DB) & HIBP k-Anonymity / DoH: Unlimited
    private static final int XON_MAX_REQUESTS_PER_MINUTE = 10;
    private static final long ONE_MINUTE_MILLIS = 60 * 1000L;

    private final Map<String, UserRateLimitWindow> rateLimitMap = new ConcurrentHashMap<>();

    /**
     * Read-only quota status check (does not consume a request).
     */
    public synchronized Map<String, Object> getQuotaStatus(String userKey, String engineMode) {
        return evaluateQuota(userKey, engineMode, false);
    }

    /**
     * Check and consume one quota unit if applicable for the given engineMode.
     */
    public synchronized Map<String, Object> checkAndConsumeQuota(String userKey, String engineMode) {
        return evaluateQuota(userKey, engineMode, true);
    }

    private Map<String, Object> evaluateQuota(String userKey, String engineMode, boolean consume) {
        Map<String, Object> status = new HashMap<>();

        if ("LOCAL".equalsIgnoreCase(engineMode)) {
            status.put("allowed", true);
            status.put("maxLimit", "UNLIMITED");
            status.put("usedQuota", 0);
            status.put("remainingQuota", "UNLIMITED");
            status.put("resetInSeconds", 0);
            status.put("sdkRateLimit", "Local Engine H2 Database (Unlimited Scraped Disclosures)");
            status.put("engineMode", "LOCAL");
            return status;
        }

        if ("HIBP_HIGH_CAPACITY".equalsIgnoreCase(engineMode)) {
            status.put("allowed", true);
            status.put("maxLimit", "UNLIMITED");
            status.put("usedQuota", 0);
            status.put("remainingQuota", "UNLIMITED");
            status.put("resetInSeconds", 0);
            status.put("sdkRateLimit", "Public k-Anonymity / DoH API (High Capacity)");
            status.put("engineMode", "HIBP_HIGH_CAPACITY");
            return status;
        }

        String safeKey = (userKey == null || userKey.isBlank()) ? "default_user" : userKey;
        long now = System.currentTimeMillis();
        UserRateLimitWindow window = rateLimitMap.computeIfAbsent(safeKey, k -> new UserRateLimitWindow(now));

        if (now - window.startTime >= ONE_MINUTE_MILLIS) {
            window.startTime = now;
            window.requestCount = 0;
        }

        boolean isAllowed = window.requestCount < XON_MAX_REQUESTS_PER_MINUTE;
        if (consume && isAllowed) {
            window.requestCount++;
        }

        long secondsUntilReset = Math.max(1, (ONE_MINUTE_MILLIS - (now - window.startTime)) / 1000);
        int remainingQuota = Math.max(0, XON_MAX_REQUESTS_PER_MINUTE - window.requestCount);

        status.put("allowed", isAllowed);
        status.put("maxLimit", XON_MAX_REQUESTS_PER_MINUTE);
        status.put("usedQuota", window.requestCount);
        status.put("remainingQuota", remainingQuota);
        status.put("resetInSeconds", secondsUntilReset);
        status.put("sdkRateLimit", "XposedOrNot Global SDK (10 req/min)");
        status.put("engineMode", "XPOSEDORNOT_SDK");

        return status;
    }

    private static class UserRateLimitWindow {
        long startTime;
        int requestCount;

        UserRateLimitWindow(long startTime) {
            this.startTime = startTime;
            this.requestCount = 0;
        }
    }
}
