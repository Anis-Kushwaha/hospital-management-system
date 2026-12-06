package com.hms.hmsbackend.controller;

import com.hms.hmsbackend.dto.AdminPatientHistoryResponse;
import com.hms.hmsbackend.service.AdminPatientHistoryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/patients")
@CrossOrigin(
        originPatterns = {
                "http://localhost:5173",
                "https://*.vercel.app"
        }
)
public class AdminPatientHistoryController {
    private final AdminPatientHistoryService adminPatientHistoryService;

    public AdminPatientHistoryController(
            AdminPatientHistoryService adminPatientHistoryService) {

        this.adminPatientHistoryService = adminPatientHistoryService;
    }

    @GetMapping
    public List<AdminPatientHistoryResponse> searchPatients(
            @RequestParam String email) {

        return adminPatientHistoryService.searchByEmail(email);
    }
}
