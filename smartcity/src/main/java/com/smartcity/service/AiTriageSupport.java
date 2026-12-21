package com.smartcity.service;

import java.util.List;
import java.util.Locale;

/**
 * Shared heuristic triage helper that maps civic complaint text and categories
 * to municipal departments, priorities, and SLA targets.
 */
public final class AiTriageSupport {

    public record TriageResult(
            String suggestedTitle,
            String category,
            String department,
            String priority,
            int slaHours,
            String reason
    ) {}

    private record CategoryRule(
            String category,
            String department,
            List<String> keywords
    ) {}

    private static final List<CategoryRule> CATEGORY_RULES = List.of(
            new CategoryRule("Road & Potholes", "Road Maintenance", List.of(
                    "pothole", "road", "asphalt", "highway", "street", "crack", "speed breaker",
                    "footpath", "pavement", "manhole", "khadda", "sadak", "rasta",
                    "गड्ढा", "गड्ढे", "सड़क", "रस्ता", "खड्डा", "खड्डे", "फुटपाथ"
            )),
            new CategoryRule("Garbage & Waste", "Sanitation", List.of(
                    "garbage", "waste", "trash", "dump", "litter", "dustbin", "sanitation",
                    "clean", "smell", "kachra", "kuda", "swachh", "ghantagadi",
                    "कचरा", "कूड़ा", "गंदगी", "डस्टबिन", "सफाई"
            )),
            new CategoryRule("Streetlight", "Electrical", List.of(
                    "streetlight", "light", "lamp", "dark", "bulb", "pole", "electric",
                    "wire", "spark", "short circuit", "bijli", "batti", "diva",
                    "स्ट्रीटलाइट", "बिजली", "बत्ती", "खंभा", "तार", "अंधेरा", "दिवा", "पथदिव"
            )),
            new CategoryRule("Water Supply", "Water Supply", List.of(
                    "water", "pipe", "leak", "tap", "supply", "pressure", "contaminated",
                    "dirty water", "tanker", "pani", "nal", "jal",
                    "पानी", "पाइप", "नल", "जल", "पाणी", "लीक"
            )),
            new CategoryRule("Drainage & Sewage", "Drainage", List.of(
                    "drain", "sewage", "sewer", "gutter", "overflow", "flood", "waterlogging",
                    "clog", "stagnant", "nala", "gatar",
                    "नाला", "नाली", "सीवर", "गटर", "जलभराव", "ड्रेनेज", "सांडपाणी"
            )),
            new CategoryRule("Public Infrastructure", "Civil Works", List.of(
                    "park", "bench", "bridge", "bus stop", "toilet", "building", "wall",
                    "tree", "fallen", "traffic signal", "signboard", "garden",
                    "पार्क", "बगीचा", "शौचालय", "पेड़", "पुल", "बेंच"
            ))
    );

    private static final List<String> HIGH_URGENCY_KEYWORDS = List.of(
            "accident", "emergency", "danger", "dangerous", "hazard", "spark", "live wire",
            "open manhole", "collapse", "flood", "flooding", "burst", "sewage overflow",
            "hospital", "school", "highway", "urgent", "critical", "fire", "fallen tree",
            "darkness", "crime", "poison", "contaminated", "toxic"
    );

    private static final List<String> LOW_URGENCY_KEYWORDS = List.of(
            "paint", "faded", "minor", "bench", "trimming", "cosmetic", "small", "request"
    );

    private AiTriageSupport() {}

    public static TriageResult analyze(String title, String description, String providedCategory) {
        String combined = (safe(title) + " " + safe(description)).toLowerCase(Locale.ROOT);

        String category = (providedCategory != null && !providedCategory.isBlank())
                ? providedCategory.trim()
                : inferCategory(combined);

        String department = mapDepartment(category);

        String priority = "MEDIUM";
        int slaHours = 48;
        String reason = "Standard civic maintenance priority (48-hour SLA).";

        String matchedUrgency = HIGH_URGENCY_KEYWORDS.stream()
                .filter(combined::contains)
                .findFirst()
                .orElse(null);

        if (matchedUrgency != null) {
            priority = "HIGH";
            slaHours = 12;
            reason = "High safety or public-health impact detected ('" + matchedUrgency + "') — 12-hour rapid response SLA.";
        } else if (LOW_URGENCY_KEYWORDS.stream().anyMatch(combined::contains)) {
            priority = "LOW";
            slaHours = 72;
            reason = "Routine maintenance request — 72-hour scheduled SLA.";
        }

        String suggestedTitle = (title != null && !title.isBlank())
                ? title.trim()
                : generateTitle(category, description);

        return new TriageResult(suggestedTitle, category, department, priority, slaHours, reason);
    }

    public static String mapDepartment(String category) {
        if (category == null) return "General Municipal Services";
        String normalized = category.trim().toLowerCase(Locale.ROOT);
        for (CategoryRule rule : CATEGORY_RULES) {
            if (rule.category().toLowerCase(Locale.ROOT).equals(normalized)) {
                return rule.department();
            }
        }
        if (normalized.contains("road")) return "Road Maintenance";
        if (normalized.contains("garbage") || normalized.contains("waste")) return "Sanitation";
        if (normalized.contains("light") || normalized.contains("electric")) return "Electrical";
        if (normalized.contains("water")) return "Water Supply";
        if (normalized.contains("drain") || normalized.contains("sew")) return "Drainage";
        if (normalized.contains("infra")) return "Civil Works";
        return "General Municipal Services";
    }

    public static String normalizePriority(String priority, String title, String description, String category) {
        if (priority != null && !priority.isBlank()) {
            String upper = priority.trim().toUpperCase(Locale.ROOT);
            if (upper.equals("HIGH") || upper.equals("MEDIUM") || upper.equals("LOW")) {
                return upper;
            }
        }
        return analyze(title, description, category).priority();
    }

    private static String inferCategory(String combinedLower) {
        int bestScore = 0;
        String bestCategory = "Other";
        for (CategoryRule rule : CATEGORY_RULES) {
            int score = 0;
            for (String kw : rule.keywords()) {
                if (combinedLower.contains(kw)) {
                    score++;
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestCategory = rule.category();
            }
        }
        return bestCategory;
    }

    private static String generateTitle(String category, String description) {
        if (description == null || description.isBlank()) {
            return category + " Issue Reported";
        }
        String clean = description.trim().replaceAll("\\s+", " ");
        if (clean.length() <= 68) {
            return clean;
        }
        return clean.substring(0, 65).trim() + "...";
    }

    private static String safe(String val) {
        return val == null ? "" : val;
    }
}
