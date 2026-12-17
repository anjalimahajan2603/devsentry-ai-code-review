package com.devsentry.review.web;

import com.devsentry.review.dto.DashboardResponse;
import com.devsentry.review.security.AuthUser;
import com.devsentry.review.service.ReviewService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final ReviewService reviewService;

    public DashboardController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    public DashboardResponse dashboard(@AuthenticationPrincipal AuthUser principal) {
        return reviewService.dashboard(principal);
    }
}
