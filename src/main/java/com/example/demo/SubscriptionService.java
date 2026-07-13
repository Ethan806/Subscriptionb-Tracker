package com.example.demo;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class SubscriptionService {

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private UserRepository userRepository;

    private User getLoggedInUser() {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public SubscriptionResponse createSubscription(SubscriptionRequest request) {

        User user = getLoggedInUser();

        Subscription subscription = new Subscription();

        subscription.setServiceName(request.getServiceName());
        subscription.setAmount(request.getAmount());
        subscription.setRenewalDate(request.getRenewalDate());
        subscription.setBillingCycle(request.getBillingCycle());
        subscription.setCategory(request.getCategory());
        subscription.setNotes(request.getNotes());
        subscription.setActive(request.isActive());

        subscription.setUser(user);

        Subscription saved = subscriptionRepository.save(subscription);

        return mapToResponse(saved);
    }

    public List<Subscription> getSubscriptions() {

        User user = getLoggedInUser();

        return subscriptionRepository.findByUser(user);
    }

    public Subscription getSubscription(Long id) {

        User user = getLoggedInUser();

        return subscriptionRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));
    }

    public SubscriptionResponse updateSubscription(Long id,
            SubscriptionRequest request) {

        User user = getLoggedInUser();

        Subscription subscription = subscriptionRepository
                .findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        subscription.setServiceName(request.getServiceName());
        subscription.setAmount(request.getAmount());
        subscription.setRenewalDate(request.getRenewalDate());
        subscription.setBillingCycle(request.getBillingCycle());
        subscription.setCategory(request.getCategory());
        subscription.setNotes(request.getNotes());
        subscription.setActive(request.isActive());

        Subscription updated = subscriptionRepository.save(subscription);

        return mapToResponse(updated);
    }

    public void deleteSubscription(Long id) {

        User user = getLoggedInUser();

        Subscription subscription = subscriptionRepository
                .findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        subscriptionRepository.delete(subscription);
    }

    private SubscriptionResponse mapToResponse(Subscription subscription) {

        SubscriptionResponse response = new SubscriptionResponse();

        response.setId(subscription.getId());
        response.setServiceName(subscription.getServiceName());
        response.setAmount(subscription.getAmount());
        response.setRenewalDate(subscription.getRenewalDate());
        response.setBillingCycle(subscription.getBillingCycle());
        response.setCategory(subscription.getCategory());
        response.setNotes(subscription.getNotes());
        response.setActive(subscription.isActive());

        return response;
    }
}