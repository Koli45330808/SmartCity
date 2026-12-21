package com.smartcity.controller;

import com.smartcity.service.AiAssistantService;
import com.smartcity.service.AiAssistantService.ChatReplyDto;
import com.smartcity.service.AiTriageSupport.TriageResult;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class AiAssistantController {

    private final AiAssistantService aiAssistantService;

    public AiAssistantController(AiAssistantService aiAssistantService) {
        this.aiAssistantService = aiAssistantService;
    }

    public record ChatRequest(
            @NotBlank(message = "Message is required")
            @Size(max = 2000, message = "Message cannot exceed 2000 characters")
            String message,
            String language
    ) {}

    public record AnalyzeComplaintRequest(
            String title,
            String description,
            String category
    ) {}

    @PostMapping("/api/ai/chat")
    public ResponseEntity<ChatReplyDto> chat(
            @Valid @RequestBody ChatRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                aiAssistantService.chat(authentication.getName(), request.message(), request.language())
        );
    }

    @GetMapping("/api/ai/history")
    public ResponseEntity<List<ChatReplyDto>> getHistory(Authentication authentication) {
        return ResponseEntity.ok(aiAssistantService.getHistory(authentication.getName()));
    }

    @DeleteMapping("/api/ai/history")
    public ResponseEntity<Map<String, String>> clearHistory(Authentication authentication) {
        aiAssistantService.clearHistory(authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Chat history cleared"));
    }

    @PostMapping("/api/ai/analyze-complaint")
    public ResponseEntity<TriageResult> analyzeComplaint(
            @RequestBody AnalyzeComplaintRequest request
    ) {
        return ResponseEntity.ok(
                aiAssistantService.analyzeComplaint(request.title(), request.description(), request.category())
        );
    }

    @PostMapping("/api/public/assistant")
    public ResponseEntity<ChatReplyDto> publicAssistant(
            @Valid @RequestBody ChatRequest request
    ) {
        return ResponseEntity.ok(
                aiAssistantService.publicChat(request.message(), request.language())
        );
    }
}
