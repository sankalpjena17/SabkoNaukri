package com.sabkonaukri.repository;

import com.sabkonaukri.domain.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OtpRepository extends JpaRepository<OtpVerification, Long> {
    Optional<OtpVerification> findTopByIdentifierAndTypeAndIsVerifiedFalseOrderByIdDesc(String identifier, String type);

    List<OtpVerification> findByIdentifierAndTypeAndIsVerifiedFalseOrderByIdDesc(String identifier, String type);
}
