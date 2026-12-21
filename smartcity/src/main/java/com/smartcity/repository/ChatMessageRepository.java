package com.smartcity.repository;

import com.smartcity.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findTop50ByUserIdOrderByCreatedAtAsc(Long userId);
    void deleteByUserId(Long userId);
}
