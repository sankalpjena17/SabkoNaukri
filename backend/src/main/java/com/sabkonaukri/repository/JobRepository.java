package com.sabkonaukri.repository;

import com.sabkonaukri.domain.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByStatus(String status);

    List<Job> findByTitleContainingIgnoreCase(String title);

    List<Job> findByCompanyId(Long companyId);

    List<Job> findByPostedByIdOrderByPostedDateDesc(Long postedById);
}
