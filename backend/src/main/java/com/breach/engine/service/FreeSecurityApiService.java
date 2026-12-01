package com.breach.engine.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.xposedornot.XposedOrNot;
import com.xposedornot.exceptions.ValidationException;
import com.xposedornot.models.EmailBreachResponse;
import jakarta.annotation.PreDestroy;
import org.apache.commons.codec.digest.DigestUtils;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class FreeSecurityApiService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final XposedOrNot xposedOrNotClient = XposedOrNot.builder().build();

    @PreDestroy
    public void cleanup() {
        xposedOrNotClient.close();
    }

    /**
     * Search Identity (Email) across XposedOrNot SDK & Public Feeds
     */
    public Map<String, Object> searchIdentityExposure(String query) {
        Map<String, Object> responseMap = new HashMap<>();
        responseMap.put("query", query);
        responseMap.put("identifier", query);
        responseMap.put("searchedAt", new Date().toString());

        try {
            EmailBreachResponse breachResp = xposedOrNotClient.email().check(query);

            if (breachResp != null && breachResp.getBreachNames() != null && !breachResp.getBreachNames().isEmpty()) {
                List<String> breachList = breachResp.getBreachNames();
                responseMap.put("isExposed", true);
                responseMap.put("exposureCount", breachList.size());
                responseMap.put("breachesCount", breachList.size());

                List<Map<String, Object>> breachesData = new ArrayList<>();
                for (String breachName : breachList) {
                    Map<String, Object> bData = new HashMap<>();
                    bData.put("title", breachName);
                    bData.put("breachName", breachName);
                    bData.put("name", breachName);
                    bData.put("domain", breachName.toLowerCase().replaceAll("[^a-z0-9]", "") + ".com");
                    bData.put("severity", "HIGH");
                    bData.put("description", "Publicly disclosed data leak recorded in XposedOrNot repository.");
                    breachesData.add(bData);
                }
                responseMap.put("breaches", breachesData);
                responseMap.put("dataSource", "XposedOrNot Global Java SDK");
                return responseMap;
            }
        } catch (ValidationException ve) {
            responseMap.put("validationError", ve.getMessage());
        } catch (Exception e) {
            System.err.println("XposedOrNot SDK Note: " + e.getMessage());
        }

        // Email is clean or invalid format
        responseMap.put("isExposed", false);
        responseMap.put("exposureCount", 0);
        responseMap.put("breachesCount", 0);
        responseMap.put("breaches", new ArrayList<>());
        responseMap.put("dataSource", "XposedOrNot Global Java SDK");
        return responseMap;
    }

    /**
     * Check Password Leak via HaveIBeenPwned k-Anonymity SHA-1 API
     */
    public Map<String, Object> checkPasswordPwnedStatus(String rawPassword) {
        Map<String, Object> result = new HashMap<>();
        String sha1Hash = DigestUtils.sha1Hex(rawPassword).toUpperCase();
        String prefix = sha1Hash.substring(0, 5);
        String suffix = sha1Hash.substring(5);
        double entropy = calculatePasswordEntropy(rawPassword);

        HttpURLConnection conn = null;
        try {
            URL url = new URL("https://api.pwnedpasswords.com/range/" + prefix);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setRequestProperty("User-Agent", "CYPR-Naina-Engine/1.0");
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(5000);

            if (conn.getResponseCode() == 200) {
                long count = 0;
                try (BufferedReader reader = new BufferedReader(
                        new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        String[] parts = line.split(":");
                        if (parts.length == 2 && parts[0].trim().equals(suffix)) {
                            count = Long.parseLong(parts[1].trim());
                            break;
                        }
                    }
                }

                result.put("sha1Prefix", prefix);
                result.put("sha1SuffixMasked", "****" + suffix.substring(suffix.length() - 4));
                result.put("pwnCount", count);
                result.put("isExposed", count > 0);
                result.put("entropyScore", entropy);
                result.put("strengthRating", count > 0 ? "COMPROMISED" : rateByEntropy(entropy));
                result.put("apiProvider", "HIBP k-Anonymity SHA-1 API");
                return result;
            }
        } catch (Exception e) {
            System.err.println("HIBP k-Anonymity lookup note: " + e.getMessage());
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }

        // Offline / API unreachable fallback (never fabricate a leak count)
        result.put("sha1Prefix", prefix);
        result.put("sha1SuffixMasked", "****" + suffix.substring(suffix.length() - 4));
        result.put("pwnCount", 0L);
        result.put("isExposed", false);
        result.put("apiUnavailable", true);
        result.put("entropyScore", entropy);
        result.put("strengthRating", rateByEntropy(entropy));
        result.put("apiProvider", "Local Entropy Evaluator (HIBP Unreachable)");
        return result;
    }

    public double calculatePasswordEntropy(String password) {
        if (password == null || password.isEmpty()) {
            return 0.0;
        }
        boolean hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
        for (int i = 0; i < password.length(); i++) {
            char c = password.charAt(i);
            if (Character.isLowerCase(c)) hasLower = true;
            else if (Character.isUpperCase(c)) hasUpper = true;
            else if (Character.isDigit(c)) hasDigit = true;
            else hasSymbol = true;
        }
        int poolSize = 0;
        if (hasLower) poolSize += 26;
        if (hasUpper) poolSize += 26;
        if (hasDigit) poolSize += 10;
        if (hasSymbol) poolSize += 32;
        if (poolSize == 0) poolSize = 26;

        double bits = password.length() * (Math.log(poolSize) / Math.log(2));
        return Math.round(bits * 10.0) / 10.0;
    }

    private String rateByEntropy(double entropy) {
        if (entropy >= 60.0) return "STRONG";
        if (entropy >= 40.0) return "MODERATE";
        return "WEAK";
    }

    /**
     * Audit Domain Security via Cloudflare DNS-over-HTTPS
     */
    public Map<String, Object> auditDomainSecurity(String domain) {
        Map<String, Object> audit = new HashMap<>();
        String cleanDomain = cleanDomainName(domain);
        audit.put("domain", cleanDomain);

        String spfRecord = queryDohTxtRecord(cleanDomain, "v=spf1");
        String dmarcRecord = queryDohTxtRecord("_dmarc." + cleanDomain, "v=DMARC1");

        boolean hasSpf = spfRecord != null;
        boolean hasDmarc = dmarcRecord != null;

        int score = 100;
        if (!hasSpf) score -= 35;
        if (!hasDmarc) score -= 35;

        audit.put("securityScore", score);
        audit.put("grade", score >= 80 ? "A" : score >= 60 ? "B" : score >= 40 ? "C" : "F");
        audit.put("hasSpfRecord", hasSpf);
        audit.put("hasDmarcRecord", hasDmarc);
        audit.put("spfRecord", spfRecord);
        audit.put("dmarcRecord", dmarcRecord);
        audit.put("dohProvider", "Cloudflare DoH DNS");

        return audit;
    }

    public String cleanDomainName(String rawDomain) {
        if (rawDomain == null) return "";
        String clean = rawDomain.trim().toLowerCase();
        clean = clean.replaceFirst("^https?://", "");
        clean = clean.replaceFirst("^www\\.", "");
        clean = clean.replaceAll("/.*$", "");
        clean = clean.replaceAll(":\\d+$", "");
        return clean;
    }

    private String queryDohTxtRecord(String domain, String expectedPrefix) {
        HttpURLConnection conn = null;
        try {
            String encoded = URLEncoder.encode(domain, StandardCharsets.UTF_8);
            URL url = new URL("https://cloudflare-dns.com/dns-query?name=" + encoded + "&type=TXT");
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Accept", "application/dns-json");
            conn.setConnectTimeout(4000);
            conn.setReadTimeout(4000);

            if (conn.getResponseCode() == 200) {
                try (BufferedReader reader = new BufferedReader(
                        new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    JsonNode root = objectMapper.readTree(reader);
                    JsonNode answers = root.path("Answer");
                    if (answers.isArray()) {
                        for (JsonNode answer : answers) {
                            String data = answer.path("data").asText("");
                            String unquoted = data.replace("\"", "").trim();
                            if (unquoted.toLowerCase().contains(expectedPrefix.toLowerCase())) {
                                return unquoted;
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("DoH DNS lookup note for " + domain + ": " + e.getMessage());
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }
        return null;
    }
}
