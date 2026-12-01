package com.breach.engine.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class BreachApiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void statsEndpointReturnsSeededBreaches() throws Exception {
        mockMvc.perform(get("/api/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.engineStatus").value("ONLINE"))
                .andExpect(jsonPath("$.indexedBreaches").isNumber());
    }

    @Test
    void localSearchMatchesEmailDomainInSeededBreaches() throws Exception {
        mockMvc.perform(get("/api/breach/search")
                        .param("query", "user@adobe.com")
                        .param("engineMode", "LOCAL"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.query").value("user@adobe.com"))
                .andExpect(jsonPath("$.identifier").value("user@adobe.com"))
                .andExpect(jsonPath("$.isExposed").value(true))
                .andExpect(jsonPath("$.breachesCount").isNumber())
                .andExpect(jsonPath("$.breaches[0].domain").value("adobe.com"));
    }

    @Test
    void emptyInputsReturnBadRequest() throws Exception {
        mockMvc.perform(get("/api/breach/search").param("query", "   "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());

        mockMvc.perform(get("/api/domain/audit").param("domain", " "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());

        mockMvc.perform(post("/api/password/check")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void rateLimitStatusEndpointIsReadOnly() throws Exception {
        mockMvc.perform(get("/api/user/rate-limit").param("userKey", "readonly_tester"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.usedQuota").value(0));

        mockMvc.perform(get("/api/user/rate-limit").param("userKey", "readonly_tester"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.usedQuota").value(0));
    }
}
