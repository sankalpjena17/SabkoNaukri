package com.sabkonaukri.repository;

import com.sabkonaukri.domain.entity.Application;
import com.sabkonaukri.domain.enums.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByCandidateId(Long candidateId);

    @Query("""
            select a from Application a
            join fetch a.job j
            left join fetch j.company
            where a.candidate.id = :candidateId
            order by a.appliedDate desc
            """)
    List<Application> findDetailedByCandidateIdOrderByAppliedDateDesc(@Param("candidateId") Long candidateId);

    List<Application> findByJobId(Long jobId);

    @Query("""
            select a from Application a
            join fetch a.job j
            left join fetch j.company
            join fetch a.candidate c
            where j.postedBy.id = :postedById
            order by a.appliedDate desc
            """)
    List<Application> findDetailedByJobPostedByIdOrderByAppliedDateDesc(@Param("postedById") Long postedById);

    @Query("""
            select a from Application a
            join fetch a.job j
            left join fetch j.company
            join fetch a.candidate c
            where a.id = :id
            and j.postedBy.id = :postedById
            """)
    Optional<Application> findDetailedByIdAndJobPostedById(@Param("id") Long id, @Param("postedById") Long postedById);

    @Query("""
            select a from Application a
            join fetch a.job j
            left join fetch j.company
            join fetch j.postedBy
            join fetch a.candidate
            where a.id = :id
            """)
    Optional<Application> findForChatById(@Param("id") Long id);

    Optional<Application> findByIdAndJobPostedById(Long id, Long postedById);

    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);

    long countByCandidateId(Long candidateId);

    long countByCandidateIdAndStatus(Long candidateId, ApplicationStatus status);

    long countByJobPostedById(Long postedById);

    boolean existsByCandidateIdAndJobPostedById(Long candidateId, Long postedById);
}
