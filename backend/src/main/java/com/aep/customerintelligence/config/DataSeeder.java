package com.aep.customerintelligence.config;

import com.aep.customerintelligence.entity.Customer;
import com.aep.customerintelligence.repository.CustomerRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(CustomerRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.save(customer("Rahul Kumar", "rahul@example.com", "9876543210", "High Value", 125000.0, 15, 3));
                repository.save(customer("Priya Sharma", "priya@example.com", "9876543211", "Regular", 45000.0, 7, 1));
                repository.save(customer("Arjun Kumar", "arjun@example.com", "9876543212", "At Risk", 18000.0, 3, 4));
                repository.save(customer("Sneha Rao", "sneha@example.com", "9876543213", "New", 12000.0, 2, 0));
            }
        };
    }

    private Customer customer(String name, String email, String phone,
                              String segment, Double purchase, Integer orders, Integer tickets) {
        Customer c = new Customer();
        c.setName(name);
        c.setEmail(email);
        c.setPhone(phone);
        c.setSegment(segment);
        c.setTotalPurchase(purchase);
        c.setOrders(orders);
        c.setSupportTickets(tickets);
        return c;
    }
}
