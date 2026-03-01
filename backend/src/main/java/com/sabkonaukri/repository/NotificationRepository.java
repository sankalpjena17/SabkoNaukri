package com.sabkonaukri.repository;

import com.sabkonaukri.domain.entity.Notification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("""
            select n from Notification n
            left join fetch n.actor
            left join fetch n.application
            left join fetch n.job
            where n.recipient.id = :recipientId
            order by n.createdAt desc, n.id desc
            """)
    List<Notification> findLatestByRecipientId(@Param("recipientId") Long recipientId, Pageable pageable);

    Optional<Notification> findByIdAndRecipientId(Long id, Long recipientId);

    long countByRecipientIdAndIsReadFalse(Long recipientId);

    @Modifying
    @Query("""
            update Notification n
            set n.isRead = true
            where n.recipient.id = :recipientId
            and n.isRead = false
            """)
    int markAllReadByRecipientId(@Param("recipientId") Long recipientId);
}
