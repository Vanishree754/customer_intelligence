package com.aep.customerintelligence.repository;

import com.aep.customerintelligence.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
}