package com.aep.customerintelligence.controller;

import com.aep.customerintelligence.service.CustomerService;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    private final CustomerService service;

    public DashboardController(CustomerService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalCustomers", service.count());
        result.put("highValueCustomers", service.countBySegment("High Value"));
        result.put("regularCustomers", service.countBySegment("Regular"));
        result.put("newCustomers", service.countBySegment("New"));
        result.put("atRiskCustomers", service.countBySegment("At Risk"));
        return result;
    }
}
