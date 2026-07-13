package com.example.demo;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
@RestController
@RequestMapping("/subscription")
public class SubscriptionController {

    @Autowired
    private SubscriptionService subscriptionService;

    @PostMapping
    public SubscriptionResponse createSubscription(
            @Valid @RequestBody SubscriptionRequest request) {

        return subscriptionService.createSubscription(request);
    }

    @GetMapping
    public List<Subscription> getSubscriptions() {

        return subscriptionService.getSubscriptions();
    }

    @GetMapping("/{id}")
    public Subscription getSubscription(
            @PathVariable Long id) {

        return subscriptionService.getSubscription(id);
    }

    @PutMapping("/{id}")
    public SubscriptionResponse updateSubscription(
            @PathVariable Long id,
            @Valid @RequestBody SubscriptionRequest request) {

        return subscriptionService.updateSubscription(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteSubscription(
            @PathVariable Long id) {

        subscriptionService.deleteSubscription(id);

        return "Subscription deleted successfully";
    }
}