

package za.co.northstar.northstar_api.controller;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import za.co.northstar.northstar_api.dto.AdminApplicationResponse;
import za.co.northstar.northstar_api.dto.ApplicationRequest;
import za.co.northstar.northstar_api.dto.ApplicationResponse;
import za.co.northstar.northstar_api.dto.ApplicationStatusUpdateRequest;
import za.co.northstar.northstar_api.dto.ApplicationUpdateRequest;

import za.co.northstar.northstar_api.service.ApplicationService;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    // CREATE
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApplicationResponse submitApplication(
            @Valid @RequestBody ApplicationRequest request) {

        return applicationService.submitApplication(request);
    }

    // READ: Track one application
    @GetMapping("/{reference}")
    public ApplicationResponse trackApplication(
            @PathVariable String reference) {

        return applicationService.trackApplication(reference);
    }

    // READ: Retrieve all applications
    @GetMapping
    public List<AdminApplicationResponse> getAllApplications() {

        return applicationService.getAllApplications();
    }

    // UPDATE: Edit applicant and application details
    @PutMapping("/{reference}")
    public AdminApplicationResponse updateApplication(
            @PathVariable String reference,
            @Valid @RequestBody ApplicationUpdateRequest request) {

        return applicationService.updateApplication(reference, request);
    }

    // UPDATE: Change application status
    @PatchMapping("/{reference}/status")
    public ApplicationResponse updateApplicationStatus(
            @PathVariable String reference,
            @Valid @RequestBody ApplicationStatusUpdateRequest request) {

        return applicationService.updateApplicationStatus(reference, request);
    }

    // DELETE
    @DeleteMapping("/{reference}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteApplication(
            @PathVariable String reference) {

        applicationService.deleteApplication(reference);
    }
}
