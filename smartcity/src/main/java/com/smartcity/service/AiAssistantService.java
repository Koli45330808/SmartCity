package com.smartcity.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcity.entity.ChatMessage;
import com.smartcity.entity.Complaint;
import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.ChatMessageRepository;
import com.smartcity.repository.ComplaintRepository;
import com.smartcity.repository.NotificationRepository;
import com.smartcity.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AiAssistantService {

    public record ChatAction(
            String label,
            String route,
            Map<String, String> prefill
    ) {}

    public record ChatReplyDto(
            Long id,
            String sender,
            String text,
            String language,
            String intent,
            String engine,
            List<ChatAction> actions,
            List<String> followUps,
            LocalDateTime createdAt
    ) {}

    private static final Pattern COMPLAINT_ID_PATTERN = Pattern.compile("(?:complaint\\s*#?|#)\\s*(\\d+)", Pattern.CASE_INSENSITIVE);
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final ChatMessageRepository chatMessageRepository;
    private final ComplaintRepository complaintRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final String geminiApiKey;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(6))
            .build();

    public AiAssistantService(
            ChatMessageRepository chatMessageRepository,
            ComplaintRepository complaintRepository,
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            @Value("${app.ai.gemini-api-key:}") String geminiApiKey
    ) {
        this.chatMessageRepository = chatMessageRepository;
        this.complaintRepository = complaintRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.geminiApiKey = geminiApiKey;
    }

    @Transactional(readOnly = true)
    public List<ChatReplyDto> getHistory(String email) {
        User user = findUser(email);
        return chatMessageRepository.findTop50ByUserIdOrderByCreatedAtAsc(user.getId())
                .stream()
                .map(msg -> new ChatReplyDto(
                        msg.getId(),
                        msg.getSender(),
                        msg.getContent(),
                        msg.getLanguage(),
                        msg.getIntent(),
                        "smartcity-db",
                        deserializeActions(msg.getActionsJson()),
                        List.of(),
                        msg.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public void clearHistory(String email) {
        User user = findUser(email);
        chatMessageRepository.deleteByUserId(user.getId());
    }

    @Transactional
    public ChatReplyDto chat(String email, String message, String language) {
        if (message == null || message.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message cannot be empty");
        }

        User user = findUser(email);
        String cleanMessage = message.trim();
        String lang = normalizeLanguage(language);

        saveMessage(user, "user", lang, cleanMessage, List.of(), "USER_QUERY");

        EngineOutput reply = generateRoleAwareReply(user, cleanMessage, lang);

        ChatMessage savedBot = saveMessage(
                user,
                "bot",
                lang,
                reply.text(),
                reply.actions(),
                reply.intent()
        );

        return new ChatReplyDto(
                savedBot.getId(),
                "bot",
                savedBot.getContent(),
                lang,
                reply.intent(),
                reply.engine(),
                reply.actions(),
                reply.followUps(),
                savedBot.getCreatedAt()
        );
    }

    public ChatReplyDto publicChat(String message, String language) {
        if (message == null || message.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message cannot be empty");
        }
        String cleanMessage = message.trim();
        String lang = normalizeLanguage(language);
        EngineOutput output = generatePublicReply(cleanMessage, lang);
        return new ChatReplyDto(
                System.currentTimeMillis(),
                "bot",
                output.text(),
                lang,
                output.intent(),
                output.engine(),
                output.actions(),
                output.followUps(),
                LocalDateTime.now()
        );
    }

    public AiTriageSupport.TriageResult analyzeComplaint(String title, String description, String category) {
        if ((description == null || description.isBlank()) && (title == null || title.isBlank())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a title or description for AI analysis"
            );
        }
        return AiTriageSupport.analyze(title, description, category);
    }

    private record EngineOutput(
            String text,
            String intent,
            String engine,
            List<ChatAction> actions,
            List<String> followUps
    ) {}

    private EngineOutput generateRoleAwareReply(User user, String message, String lang) {
        List<Complaint> userComplaints = switch (user.getRole()) {
            case CITIZEN -> complaintRepository.findByCitizenIdOrderByCreatedAtDesc(user.getId());
            case FIELD_OFFICER -> complaintRepository.findByAssignedOfficerIdOrderByCreatedAtDesc(user.getId());
            case MUNICIPAL_ADMIN -> complaintRepository.findAllByOrderByCreatedAtDesc();
        };
        long unreadNotifications = notificationRepository.countByUserIdAndReadFalse(user.getId());

        // 1. Check specific complaint ID lookup first
        Matcher idMatcher = COMPLAINT_ID_PATTERN.matcher(message);
        if (idMatcher.find()) {
            Long requestedId = Long.parseLong(idMatcher.group(1));
            Optional<Complaint> match = userComplaints.stream()
                    .filter(c -> c.getId().equals(requestedId))
                    .findFirst();
            if (match.isPresent()) {
                return buildSpecificComplaintReply(user.getRole(), match.get(), lang);
            }
            return buildMissingComplaintReply(requestedId, user.getRole(), lang);
        }

        String lower = message.toLowerCase(Locale.ROOT);

        // 2. Greetings / Help
        if (isGreeting(lower)) {
            return buildGreetingReply(user, userComplaints, unreadNotifications, lang);
        }

        // 3. Status / Tracking / Queue summary
        if (isStatusQuery(lower)) {
            return buildStatusSummaryReply(user, userComplaints, unreadNotifications, lang);
        }

        // 4. Notifications query
        if (lower.contains("notification") || lower.contains("alert") || lower.contains("unread")
                || lower.contains("सूचना") || lower.contains("अधिसूचना")) {
            return buildNotificationReply(user.getRole(), unreadNotifications, lang);
        }

        // 5. Emergency / SLA / How it works
        if (lower.contains("emergency") || lower.contains("urgent") || lower.contains("helpline")
                || lower.contains("sla") || lower.contains("how long") || lower.contains("आपात") || lower.contains("तातडी")) {
            return buildSlaAndEmergencyReply(lang);
        }

        // 6. Problem description or report intent -> run AI Triage and build prefilled report action!
        if (user.getRole() == Role.CITIZEN && (isReportOrCivicProblem(lower) || message.split("\\s+").length >= 4)) {
            AiTriageSupport.TriageResult triage = AiTriageSupport.analyze(null, message, null);
            if (!"Other".equals(triage.category()) || isReportOrCivicProblem(lower)) {
                return buildTriageDraftReply(message, triage, lang);
            }
        }

        // 7. Optional external Gemini enhancement if API key is configured
        String effectiveKey = resolveGeminiKey();
        if (effectiveKey != null && !effectiveKey.isBlank()) {
            String geminiText = tryCallGemini(effectiveKey, user, userComplaints, unreadNotifications, message, lang);
            if (geminiText != null && !geminiText.isBlank()) {
                return new EngineOutput(
                        geminiText,
                        "AI_CONVERSATION",
                        "gemini-live",
                        defaultRoleActions(user.getRole(), lang),
                        defaultFollowUps(user.getRole(), lang)
                );
            }
        }

        // 8. Intelligent contextual fallback
        return buildHelpfulFallback(user, userComplaints, lang);
    }

    private EngineOutput generatePublicReply(String message, String lang) {
        String lower = message.toLowerCase(Locale.ROOT);
        if (isReportOrCivicProblem(lower)) {
            AiTriageSupport.TriageResult triage = AiTriageSupport.analyze(null, message, null);
            String text = switch (lang) {
                case "Hindi" -> String.format(
                        "मैंने आपकी समस्या का विश्लेषण किया है:\n• श्रेणी: %s\n• विभाग: %s\n• प्राथमिकता: %s (%d घंटे SLA)\n\nशिकायत दर्ज करने के लिए साइन इन करें या नया नागरिक खाता बनाएं।",
                        triage.category(), triage.department(), triage.priority(), triage.slaHours()
                );
                case "Marathi" -> String.format(
                        "मी तुमच्या समस्येचे विश्लेषण केले आहे:\n• वर्गवारी: %s\n• विभाग: %s\n• प्राधान्य: %s (%d तास SLA)\n\nतक्रार नोंदवण्यासाठी साइन इन करा किंवा नवीन नागरिक खाते तयार करा.",
                        triage.category(), triage.department(), triage.priority(), triage.slaHours()
                );
                default -> String.format(
                        "I analyzed your issue:\n• Category: %s\n• Department: %s\n• Priority: %s (%d-hour SLA)\n\nSign in or register as a citizen to submit it with live GPS location and photo proof.",
                        triage.category(), triage.department(), triage.priority(), triage.slaHours()
                );
            };
            return new EngineOutput(
                    text,
                    "PUBLIC_TRIAGE",
                    "smartcity-ai",
                    List.of(
                            new ChatAction("Register as Citizen", "/register", Map.of()),
                            new ChatAction("Sign In to Report", "/login", Map.of())
                    ),
                    defaultFollowUps(Role.CITIZEN, lang)
            );
        }

        String text = switch (lang) {
            case "Hindi" -> "नमस्ते! SmartCity AI में आपका स्वागत है। आप यहाँ नागरिक शिकायतें (सड़क, कचरा, स्ट्रीटलाइट, पानी, ड्रेनेज) GPS लोकेशन के साथ दर्ज कर सकते हैं और उनकी लाइव स्थिति देख सकते हैं।";
            case "Marathi" -> "नमस्कार! SmartCity AI मध्ये स्वागत आहे. येथे तुम्ही GPS लोकेशनसह नागरी तक्रारी (रस्ते, कचरा, पथदिवे, पाणी, ड्रेनेज) नोंदवू शकता आणि त्यांची थेट स्थिती पाहू शकता.";
            default -> "Welcome to SmartCity AI! Citizens can report civic issues with GPS coordinates & photos, Municipal Admins verify and dispatch Field Officers, and you confirm final resolution.";
        };

        return new EngineOutput(
                text,
                "PUBLIC_INFO",
                "smartcity-ai",
                List.of(
                        new ChatAction("Citizen Login", "/login", Map.of()),
                        new ChatAction("Create Citizen Account", "/register", Map.of())
                ),
                List.of(
                        "How can I report a pothole?",
                        "What happens after I submit a complaint?",
                        "How do field officers verify repairs?"
                )
        );
    }

    private EngineOutput buildSpecificComplaintReply(Role role, Complaint c, String lang) {
        String officer = c.getAssignedOfficer() != null ? c.getAssignedOfficer().getFullName() : "Not assigned yet";
        String dept = c.getDepartment() != null ? c.getDepartment() : AiTriageSupport.mapDepartment(c.getCategory());
        String prio = c.getPriority() != null ? c.getPriority() : "MEDIUM";

        String text = switch (lang) {
            case "Hindi" -> String.format(
                    "शिकायत #%d (%s):\n• स्थिति: %s\n• श्रेणी / विभाग: %s (%s)\n• प्राथमिकता: %s\n• स्थान: %s\n• फील्ड ऑफिसर: %s%s",
                    c.getId(), c.getTitle(), formatStatusReadable(c.getStatus()),
                    c.getCategory(), dept, prio, c.getLocation(), officer,
                    "WAITING_FOR_CITIZEN".equals(c.getStatus())
                            ? "\n\nयह काम पूरा हो चुका है — कृपया विवरण पेज पर जाकर पुष्टि करें!"
                            : ""
            );
            case "Marathi" -> String.format(
                    "तक्रार #%d (%s):\n• स्थिती: %s\n• वर्गवारी / विभाग: %s (%s)\n• प्राधान्य: %s\n• ठिकाण: %s\n• फील्ड ऑफिसर: %s%s",
                    c.getId(), c.getTitle(), formatStatusReadable(c.getStatus()),
                    c.getCategory(), dept, prio, c.getLocation(), officer,
                    "WAITING_FOR_CITIZEN".equals(c.getStatus())
                            ? "\n\nकाम पूर्ण झाले आहे — कृपया तपशील पानावर जाऊन पुष्टी करा!"
                            : ""
            );
            default -> String.format(
                    "Complaint #%d — %s\n• Status: %s\n• Department: %s (%s)\n• Priority: %s\n• Location: %s\n• Assigned Officer: %s%s",
                    c.getId(), c.getTitle(), formatStatusReadable(c.getStatus()),
                    dept, c.getCategory(), prio, c.getLocation(), officer,
                    "WAITING_FOR_CITIZEN".equals(c.getStatus())
                            ? "\n\nAction needed: Work has been approved by Admin. Please review the completion photo and confirm whether the issue is resolved."
                            : ""
            );
        };

        String route = switch (role) {
            case CITIZEN -> "/citizen/complaints/" + c.getId();
            case FIELD_OFFICER -> "/officer/jobs/" + c.getId();
            case MUNICIPAL_ADMIN -> "/admin/complaints";
        };

        return new EngineOutput(
                text,
                "COMPLAINT_LOOKUP",
                "smartcity-db",
                List.of(new ChatAction("Open Complaint #" + c.getId(), route, Map.of())),
                defaultFollowUps(role, lang)
        );
    }

    private EngineOutput buildMissingComplaintReply(Long id, Role role, String lang) {
        String text = switch (lang) {
            case "Hindi" -> "मुझे आपके खाते में शिकायत #" + id + " नहीं मिली। कृपया 'My Complaints' में सही नंबर जांचें।";
            case "Marathi" -> "मला तुमच्या खात्यात तक्रार #" + id + " सापडली नाही. कृपया योग्य क्रमांक तपासा.";
            default -> "I couldn't find Complaint #" + id + " in your accessible records. Please check the complaint ID in your list.";
        };
        return new EngineOutput(text, "COMPLAINT_NOT_FOUND", "smartcity-db", defaultRoleActions(role, lang), defaultFollowUps(role, lang));
    }

    private EngineOutput buildGreetingReply(User user, List<Complaint> complaints, long unread, String lang) {
        String firstName = user.getFullName().split("\\s+")[0];
        String text = switch (lang) {
            case "Hindi" -> String.format(
                    "नमस्ते %s! मैं SmartCity AI असिस्टेंट हूँ। आपके खाते में %d शिकायतें दर्ज हैं और %d अपठित सूचनाएँ हैं। आप मुझसे किसी शिकायत का स्टेटस पूछ सकते हैं या नई समस्या लिखकर तुरंत रिपोर्ट ड्राफ्ट करवा सकते हैं।",
                    firstName, complaints.size(), unread
            );
            case "Marathi" -> String.format(
                    "नमस्कार %s! मी SmartCity AI असिस्टंट आहे. तुमच्या खात्यावर %d तक्रारी आणि %d न वाचलेल्या सूचना आहेत. तुम्ही तक्रारीची स्थिती विचारू शकता किंवा नवीन समस्येचे वर्णन लिहून तक्रार तयार करू शकता.",
                    firstName, complaints.size(), unread
            );
            default -> String.format(
                    "Hello %s! I'm your SmartCity AI Copilot connected directly to your municipal records. You currently have %d tracked record(s) and %d unread notification(s). Ask me to track any ticket (e.g. \"Track #1\"), summarize your queue, or describe a street issue and I'll auto-classify it for reporting.",
                    firstName, complaints.size(), unread
            );
        };
        return new EngineOutput(text, "GREETING", "smartcity-db", defaultRoleActions(user.getRole(), lang), defaultFollowUps(user.getRole(), lang));
    }

    private EngineOutput buildStatusSummaryReply(User user, List<Complaint> complaints, long unread, String lang) {
        if (complaints.isEmpty()) {
            String emptyText = switch (lang) {
                case "Hindi" -> "आपके पास अभी कोई दर्ज शिकायत नहीं है। क्या आप नई समस्या रिपोर्ट करना चाहते हैं?";
                case "Marathi" -> "तुमच्याकडे सध्या कोणतीही नोंदवलेली तक्रार नाही. तुम्हाला नवीन समस्या नोंदवायची आहे का?";
                default -> "You don't have any complaints on record yet. Describe an issue here or open Report Complaint to submit your first ticket!";
            };
            return new EngineOutput(emptyText, "STATUS_SUMMARY", "smartcity-db", defaultRoleActions(user.getRole(), lang), defaultFollowUps(user.getRole(), lang));
        }

        long pending = complaints.stream().filter(c -> "PENDING".equals(c.getStatus()) || "VERIFIED".equals(c.getStatus())).count();
        long active = complaints.stream().filter(c -> "ASSIGNED".equals(c.getStatus()) || "IN_PROGRESS".equals(c.getStatus()) || "COMPLETION_SUBMITTED".equals(c.getStatus()) || "REOPENED".equals(c.getStatus())).count();
        long waiting = complaints.stream().filter(c -> "WAITING_FOR_CITIZEN".equals(c.getStatus())).count();
        long closed = complaints.stream().filter(c -> "CLOSED".equals(c.getStatus()) || "RESOLVED".equals(c.getStatus())).count();

        Complaint latest = complaints.get(0);
        String text = switch (lang) {
            case "Hindi" -> String.format(
                    "लाइव सारांश (%d कुल):\n• लंबित/सत्यापित: %d\n• कार्य प्रगति पर: %d\n• आपकी पुष्टि की प्रतीक्षा: %d\n• पूर्ण/बंद: %d\n• अपठित सूचनाएँ: %d\n\nताज़ा शिकायत: #%d \"%s\" (%s)",
                    complaints.size(), pending, active, waiting, closed, unread,
                    latest.getId(), latest.getTitle(), formatStatusReadable(latest.getStatus())
            );
            case "Marathi" -> String.format(
                    "थेट सारांश (एकूण %d):\n• प्रलंबित/पडताळणी: %d\n• काम सुरू आहे: %d\n• तुमच्या पुष्टीची प्रतीक्षा: %d\n• पूर्ण/बंद: %d\n• न वाचलेल्या सूचना: %d\n\nताजी तक्रार: #%d \"%s\" (%s)",
                    complaints.size(), pending, active, waiting, closed, unread,
                    latest.getId(), latest.getTitle(), formatStatusReadable(latest.getStatus())
            );
            default -> String.format(
                    "Live Summary (%d total):\n• Pending / Verified: %d\n• Active Field Work: %d\n• Waiting Citizen Confirmation: %d\n• Closed / Resolved: %d\n• Unread Notifications: %d\n\nLatest: #%d \"%s\" — %s",
                    complaints.size(), pending, active, waiting, closed, unread,
                    latest.getId(), latest.getTitle(), formatStatusReadable(latest.getStatus())
            );
        };

        List<ChatAction> actions = new ArrayList<>(defaultRoleActions(user.getRole(), lang));
        if (user.getRole() == Role.CITIZEN) {
            actions.add(0, new ChatAction("Inspect #" + latest.getId(), "/citizen/complaints/" + latest.getId(), Map.of()));
        } else if (user.getRole() == Role.FIELD_OFFICER) {
            actions.add(0, new ChatAction("Open Job #" + latest.getId(), "/officer/jobs/" + latest.getId(), Map.of()));
        }

        return new EngineOutput(text, "STATUS_SUMMARY", "smartcity-db", actions, defaultFollowUps(user.getRole(), lang));
    }

    private EngineOutput buildNotificationReply(Role role, long unread, String lang) {
        String text = switch (lang) {
            case "Hindi" -> "आपके पास अभी " + unread + " अपठित सूचनाएँ हैं। सभी अपडेट देखने के लिए Notifications पेज खोलें।";
            case "Marathi" -> "तुमच्याकडे सध्या " + unread + " न वाचलेल्या सूचना आहेत. सर्व अपडेट्स पाहण्यासाठी Notifications उघडा.";
            default -> "You currently have " + unread + " unread notification(s). Open Notifications to inspect status updates and resolution confirmations.";
        };
        List<ChatAction> actions = role == Role.CITIZEN
                ? List.of(new ChatAction("Open Notifications", "/citizen/notifications", Map.of()))
                : defaultRoleActions(role, lang);
        return new EngineOutput(text, "NOTIFICATIONS_CHECK", "smartcity-db", actions, defaultFollowUps(role, lang));
    }

    private EngineOutput buildSlaAndEmergencyReply(String lang) {
        String text = switch (lang) {
            case "Hindi" -> "SmartCity AI SLA लक्ष्य:\n• HIGH (खतरनाक/आपातकालीन): 12 घंटे\n• MEDIUM (मानक नागरिक समस्या): 48 घंटे\n• LOW (सामान्य रखरखाव): 72 घंटे\n\nतुरंत जान-माल के खतरे (आग, करंट, बड़ी दुर्घटना) के लिए स्थानीय इमरजेंसी नंबर (112) पर कॉल करें।";
            case "Marathi" -> "SmartCity AI SLA उद्दिष्टे:\n• HIGH (धोकादायक/तातडीचे): 12 तास\n• MEDIUM (नियमित नागरी समस्या): 48 तास\n• LOW (सामान्य देखभाल): 72 तास\n\nतात्काळ जीवितहानीचा धोका (आग, वीज प्रवाह, मोठा अपघात) असल्यास कृपया 112 वर संपर्क साधा.";
            default -> "SmartCity AI Resolution SLAs:\n• HIGH Priority (safety hazards, live wires, flooding, open manholes): 12 hours\n• MEDIUM Priority (potholes, waste, streetlights, leaks): 48 hours\n• LOW Priority (minor maintenance, parks): 72 hours\n\nFor life-threatening emergencies, always call local emergency services (112) immediately.";
        };
        return new EngineOutput(text, "SLA_INFO", "smartcity-ai", List.of(), List.of("Track my complaints", "Report a pothole"));
    }

    private EngineOutput buildTriageDraftReply(String message, AiTriageSupport.TriageResult triage, String lang) {
        String text = switch (lang) {
            case "Hindi" -> String.format(
                    "मैंने आपकी समस्या के लिए AI रिपोर्ट ड्राफ्ट तैयार किया है:\n• सुझावित शीर्षक: %s\n• श्रेणी: %s\n• विभाग: %s\n• प्राथमिकता: %s (%d घंटे SLA)\n• कारण: %s\n\nनीचे दिए गए बटन से आप सीधे प्री-फिल्ड फॉर्म खोल सकते हैं!",
                    triage.suggestedTitle(), triage.category(), triage.department(), triage.priority(), triage.slaHours(), triage.reason()
            );
            case "Marathi" -> String.format(
                    "मी तुमच्या समस्येसाठी AI तक्रार मसुदा तयार केला आहे:\n• सुचवलेले शीर्षक: %s\n• वर्गवारी: %s\n• विभाग: %s\n• प्राधान्य: %s (%d तास SLA)\n• कारण: %s\n\nखालील बटणावर क्लिक करून प्री-फिल्ड फॉर्म उघडा!",
                    triage.suggestedTitle(), triage.category(), triage.department(), triage.priority(), triage.slaHours(), triage.reason()
            );
            default -> String.format(
                    "I've drafted a smart complaint classification for you:\n• Suggested Title: %s\n• Category: %s\n• Routed Department: %s\n• Priority: %s (%d-hour SLA)\n• Assessment: %s\n\nClick below to open the Report Complaint form pre-filled with these details!",
                    triage.suggestedTitle(), triage.category(), triage.department(), triage.priority(), triage.slaHours(), triage.reason()
            );
        };

        Map<String, String> prefill = new LinkedHashMap<>();
        prefill.put("title", triage.suggestedTitle());
        prefill.put("category", triage.category());
        prefill.put("description", message);
        prefill.put("priority", capitalize(triage.priority()));
        prefill.put("department", triage.department());

        return new EngineOutput(
                text,
                "COMPLAINT_DRAFT",
                "smartcity-ai",
                List.of(new ChatAction("Pre-fill & Report Issue", "/citizen/report", prefill)),
                List.of("What is the status of my complaints?", "Show SLA response times")
        );
    }

    private EngineOutput buildHelpfulFallback(User user, List<Complaint> complaints, String lang) {
        String text = switch (lang) {
            case "Hindi" -> "मैं आपकी मदद कर सकता हूँ! आप मुझे किसी शिकायत की स्थिति पूछ सकते हैं (जैसे \"मेरी शिकायतों का स्टेटस बताएं\"), किसी नंबर को ट्रैक कर सकते हैं (जैसे \"#1\"), या किसी भी सड़क/कचरे/पानी की समस्या का वर्णन लिखकर रिपोर्ट ड्राफ्ट करवा सकते हैं।";
            case "Marathi" -> "मी तुम्हाला मदत करू शकतो! तुम्ही तक्रारीची स्थिती विचारू शकता (उदा. \"माझ्या तक्रारी दाखवा\"), तक्रार क्रमांक तपासू शकता (उदा. \"#1\"), किंवा रस्ता/कचरा/पाणी समस्येचे वर्णन लिहून तक्रार मसुदा तयार करू शकता.";
            default -> String.format(
                    "I can help you with live complaint tracking (%d record(s) in your portal), instant AI issue classification & reporting, SLA timelines, and confirmation steps. Try asking \"Track my complaints\" or describe an issue in your neighborhood!",
                    complaints.size()
            );
        };
        return new EngineOutput(text, "GENERAL_HELP", "smartcity-ai", defaultRoleActions(user.getRole(), lang), defaultFollowUps(user.getRole(), lang));
    }

    private String tryCallGemini(
            String apiKey,
            User user,
            List<Complaint> complaints,
            long unread,
            String message,
            String lang
    ) {
        try {
            StringBuilder context = new StringBuilder();
            context.append("You are SmartCity AI, a helpful civic assistant. Respond concisely in ").append(lang).append(". ");
            context.append("User role: ").append(user.getRole().name()).append(", name: ").append(user.getFullName()).append(". ");
            context.append("Unread notifications: ").append(unread).append(". ");
            context.append("Recent records (max 5): ");
            complaints.stream().limit(5).forEach(c -> context.append(String.format(
                    "[#%d '%s', status=%s, category=%s, location=%s] ",
                    c.getId(), c.getTitle(), c.getStatus(), c.getCategory(), c.getLocation()
            )));

            Map<String, Object> payload = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(
                                    Map.of("text", context + "\n\nUser message: " + message)
                            ))
                    )
            );

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(10))
                    .POST(HttpRequest.BodyPublishers.ofString(MAPPER.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 200 && res.statusCode() < 300) {
                JsonNode root = MAPPER.readTree(res.body());
                JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
                if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                    return textNode.asText().trim();
                }
            }
        } catch (Exception ignored) {
            // Gracefully fall back to built-in SmartCity AI engine
        }
        return null;
    }

    private String resolveGeminiKey() {
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            return geminiApiKey.trim();
        }
        return System.getenv("GEMINI_API_KEY");
    }

    private ChatMessage saveMessage(
            User user,
            String sender,
            String language,
            String content,
            List<ChatAction> actions,
            String intent
    ) {
        ChatMessage msg = new ChatMessage();
        msg.setUser(user);
        msg.setSender(sender);
        msg.setLanguage(language);
        msg.setContent(content.length() > 3950 ? content.substring(0, 3950) : content);
        msg.setActionsJson(serializeActions(actions));
        msg.setIntent(intent);
        return chatMessageRepository.save(msg);
    }

    private String serializeActions(List<ChatAction> actions) {
        if (actions == null || actions.isEmpty()) return null;
        try {
            return MAPPER.writeValueAsString(actions);
        } catch (Exception e) {
            return null;
        }
    }

    private List<ChatAction> deserializeActions(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return MAPPER.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private String normalizeLanguage(String language) {
        if (language == null) return "English";
        String l = language.trim().toLowerCase(Locale.ROOT);
        if (l.startsWith("hi")) return "Hindi";
        if (l.startsWith("ma") || l.startsWith("mr")) return "Marathi";
        return "English";
    }

    private boolean isGreeting(String lower) {
        return lower.matches("^(hi|hello|hey|namaste|namaskar|hola|good morning|good afternoon|good evening)[!. ]*$");
    }

    private boolean isStatusQuery(String lower) {
        return lower.contains("status") || lower.contains("track") || lower.contains("my complaint")
                || lower.contains("summary") || lower.contains("queue") || lower.contains("pending")
                || lower.contains("assigned") || lower.contains("स्थिती") || lower.contains("तक्रार")
                || lower.contains("स्टेटस") || lower.contains("शिकायत");
    }

    private boolean isReportOrCivicProblem(String lower) {
        if (lower.contains("report") || lower.contains("file") || lower.contains("submit")
                || lower.contains("नोंद") || lower.contains("दर्ज")) {
            return true;
        }
        return !"Other".equals(AiTriageSupport.analyze(null, lower, null).category());
    }

    private List<ChatAction> defaultRoleActions(Role role, String lang) {
        return switch (role) {
            case CITIZEN -> List.of(
                    new ChatAction("Report New Issue", "/citizen/report", Map.of()),
                    new ChatAction("My Complaints", "/citizen/complaints", Map.of())
            );
            case FIELD_OFFICER -> List.of(
                    new ChatAction("Assigned Jobs", "/officer/jobs", Map.of()),
                    new ChatAction("Work History", "/officer/history", Map.of())
            );
            case MUNICIPAL_ADMIN -> List.of(
                    new ChatAction("Manage Complaints", "/admin/complaints", Map.of()),
                    new ChatAction("City Analytics", "/admin/analytics", Map.of())
            );
        };
    }

    private List<String> defaultFollowUps(Role role, String lang) {
        if ("Hindi".equals(lang)) {
            return List.of(
                    "मेरी शिकायतों का स्टेटस बताएं",
                    "मुख्य बाजार में बड़ा गड्ढा है",
                    "SLA समय सीमा क्या है?"
            );
        }
        if ("Marathi".equals(lang)) {
            return List.of(
                    "माझ्या तक्रारींची स्थिती सांगा",
                    "मुख्य बाजारात मोठा खड्डा आहे",
                    "SLA वेळेची मर्यादा काय आहे?"
            );
        }
        return switch (role) {
            case CITIZEN -> List.of(
                    "What is the status of my complaints?",
                    "There is a broken streetlight and dark road near school",
                    "How long does resolution take?"
            );
            case FIELD_OFFICER -> List.of(
                    "Show my assigned jobs summary",
                    "What are the SLA priorities?"
            );
            case MUNICIPAL_ADMIN -> List.of(
                    "Show city complaint queue summary",
                    "What are the SLA priorities?"
            );
        };
    }

    private String formatStatusReadable(String status) {
        if (status == null) return "Pending";
        return switch (status) {
            case "PENDING" -> "Pending Verification";
            case "VERIFIED" -> "Verified (Awaiting Assignment)";
            case "ASSIGNED" -> "Assigned to Field Officer";
            case "IN_PROGRESS" -> "Work In Progress";
            case "COMPLETION_SUBMITTED" -> "Completion Proof Submitted (Admin Review)";
            case "WAITING_FOR_CITIZEN" -> "Waiting for Citizen Confirmation";
            case "CLOSED" -> "Closed & Confirmed";
            case "REOPENED" -> "Reopened for Rework";
            case "REJECTED" -> "Rejected";
            default -> status;
        };
    }

    private String capitalize(String s) {
        if (s == null || s.isBlank()) return "Medium";
        return s.substring(0, 1).toUpperCase(Locale.ROOT) + s.substring(1).toLowerCase(Locale.ROOT);
    }
}
