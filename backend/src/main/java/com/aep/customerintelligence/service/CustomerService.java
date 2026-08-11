package com.aep.customerintelligence.service;

import com.aep.customerintelligence.entity.Customer;
import com.aep.customerintelligence.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository repository;

    public CustomerService(CustomerRepository repository) {
        this.repository = repository;
    }

    public List<Customer> getAll(String search) {
        if (search == null || search.isBlank()) {
            return repository.findAll();
        }
        return repository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search);
    }

    public Customer getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found: " + id));
    }

    public Customer create(Customer customer) {
        return repository.save(customer);
    }

    public Customer update(Long id, Customer input) {
        Customer customer = getById(id);
        customer.setName(input.getName());
        customer.setEmail(input.getEmail());
        customer.setPhone(input.getPhone());
        customer.setSegment(input.getSegment());
        customer.setTotalPurchase(input.getTotalPurchase());
        customer.setOrders(input.getOrders());
        customer.setSupportTickets(input.getSupportTickets());
        return repository.save(customer);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }

    public long count() {
        return repository.count();
    }

    public long countBySegment(String segment) {
        return repository.countBySegmentIgnoreCase(segment);
    }
}
