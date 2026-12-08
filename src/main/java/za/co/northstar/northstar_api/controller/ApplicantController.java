
package za.co.northstar.northstar_api.controller;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import za.co.northstar.northstar_api.dto.ApplicantRequest;
import za.co.northstar.northstar_api.entity.Applicant;
import za.co.northstar.northstar_api.service.ApplicantService;

import java.util.List;

@RestController
@RequestMapping("/api/applicants")
public class ApplicantController {

    private final ApplicantService applicantService;

    public ApplicantController(ApplicantService applicantService) {
        this.applicantService = applicantService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Applicant registerApplicant(
            @Valid @RequestBody ApplicantRequest request) {

        return applicantService.registerApplicant(request);
    }

    @GetMapping
    public List<Applicant> getAllApplicants() {
        return applicantService.getAllApplicants();
    }

    @GetMapping("/{id}")
    public Applicant getApplicantById(@PathVariable Long id) {
        return applicantService.getApplicantById(id);
    }
}
