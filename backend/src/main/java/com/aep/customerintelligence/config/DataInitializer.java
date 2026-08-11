package com.aep.customerintelligence.config;

import com.aep.customerintelligence.entity.User;
import com.aep.customerintelligence.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner createDefaultUser(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            if (userRepository
                    .findByEmail("vanishreegm278@gmail.com")
                    .isEmpty()) {

                User admin = new User(
                        "vanishreegm278@gmail.com",
                        passwordEncoder.encode("123456"),
                        "vanishree",
                        "ADMIN"
                );

                userRepository.save(admin);

                System.out.println(
                        "================================="
                );

                System.out.println(
                        "Default admin account created"
                );

                System.out.println(
                        "Email: vanishreegm278@gmail.com"
                );

                System.out.println(
                        "Password: 123456"
                );

                System.out.println(
                        "================================="
                );
            }
        };
    }
}