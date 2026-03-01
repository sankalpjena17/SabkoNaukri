package com.sabkonaukri.repository;

import com.sabkonaukri.domain.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("""
            select m from ChatMessage m
            join fetch m.sender
            where m.application.id = :applicationId
            order by m.createdAt asc, m.id asc
            """)
    List<ChatMessage> findDetailedByApplicationIdOrderByCreatedAtAsc(@Param("applicationId") Long applicationId);
}
