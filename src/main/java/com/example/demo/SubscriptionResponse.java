package com.example.demo;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SubscriptionResponse {

    private Long id;

    private String serviceName;

    private BigDecimal amount;

    private LocalDate renewalDate;

    private String billingCycle;

    private String category;

    private String notes;

    private boolean active;
}