package com.aep.customerintelligence.repository;

import com.aep.customerintelligence.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    List<Customer> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email);
    long countBySegmentIgnoreCase(String segment);
}
