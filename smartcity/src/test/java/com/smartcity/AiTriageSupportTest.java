package com.smartcity;

import com.smartcity.service.AiTriageSupport;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AiTriageSupportTest {

    @Test
    void detectsHighPriorityHazardAndDepartment() {
        AiTriageSupport.TriageResult result = AiTriageSupport.analyze(
                "",
                "Live electric wire sparking near school streetlight causing danger",
                null
        );

        assertEquals("Streetlight", result.category());
        assertEquals("Electrical", result.department());
        assertEquals("HIGH", result.priority());
        assertEquals(12, result.slaHours());
        assertFalse(result.suggestedTitle().isBlank());
    }

    @Test
    void detectsRoadPotholeMediumPriority() {
        AiTriageSupport.TriageResult result = AiTriageSupport.analyze(
                "Pothole on Main Road",
                "Large pothole near the central market square slowing down traffic",
                null
        );

        assertEquals("Road & Potholes", result.category());
        assertEquals("Road Maintenance", result.department());
        assertEquals("MEDIUM", result.priority());
        assertEquals(48, result.slaHours());
    }
}
