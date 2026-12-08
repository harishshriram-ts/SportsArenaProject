
package com.sportsarena.controller;

import com.sportsarena.dto.AdminReviewResponse;
import com.sportsarena.dto.AdminUserResponse;
import com.sportsarena.service.AdminReviewService;
import com.sportsarena.service.AdminService;
import com.sportsarena.service.AdminUserService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final AdminUserService adminUserService;
    private final AdminReviewService adminReviewService;

    public AdminController(
            AdminService adminService,
            AdminUserService adminUserService,
            AdminReviewService adminReviewService) {

        this.adminService = adminService;
        this.adminUserService = adminUserService;
        this.adminReviewService = adminReviewService;
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        return adminService.getStats();
    }

    @GetMapping("/users")
    public List<AdminUserResponse> getAllUsers() {
        return adminUserService.getAllUsers();
    }

    @GetMapping("/reviews")
    public List<AdminReviewResponse> getAllReviews() {
        return adminReviewService.getAllReviews();
    }

    @DeleteMapping("/reviews/{id}")
    public Map<String, String> deleteReview(@PathVariable Long id) {

        adminReviewService.deleteReview(id);

        return Map.of("message", "Review deleted successfully");
    }
}
