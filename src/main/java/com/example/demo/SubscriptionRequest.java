package com.example.demo;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SubscriptionRequest {

    @NotBlank(message = "Service name is required")
    private String serviceName;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be greater than zero")
    private BigDecimal amount;

    @NotNull(message = "Renewal date is required")
    private LocalDate renewalDate;

    @NotBlank(message = "Billing cycle is required")
    private String billingCycle;

    @NotBlank(message = "Category is required")
    private String category;

    private String notes;

    private boolean active;
}