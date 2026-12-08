
package za.co.northstar.northstar_api.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import za.co.northstar.northstar_api.dto.ApplicantRequest;
import za.co.northstar.northstar_api.entity.Applicant;
import za.co.northstar.northstar_api.exception.ApplicantNotFoundException;
import za.co.northstar.northstar_api.repository.ApplicantRepository;

import java.util.List;

@Service
@Transactional
public class ApplicantService {

    private final ApplicantRepository applicantRepository;

    public ApplicantService(ApplicantRepository applicantRepository) {
        this.applicantRepository = applicantRepository;
    }

    // Register a new applicant
    public Applicant registerApplicant(ApplicantRequest request) {

        if (applicantRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "An applicant with this email already exists."
            );
        }

        Applicant applicant = new Applicant();

        applicant.setFirstName(request.getFirstName());
        applicant.setLastName(request.getLastName());
        applicant.setEmail(request.getEmail());
        applicant.setPhone(request.getPhone());
        applicant.setDateOfBirth(request.getDateOfBirth());

        return applicantRepository.save(applicant);
    }

    // Retrieve all applicants
    @Transactional(readOnly = true)
    public List<Applicant> getAllApplicants() {
        return applicantRepository.findAll();
    }

    // Retrieve an applicant using their ID
    @Transactional(readOnly = true)
    public Applicant getApplicantById(Long id) {

        return applicantRepository.findById(id)
                .orElseThrow(() ->
                        new ApplicantNotFoundException(
                                "Applicant not found with ID: " + id
                        )
                );
    }
}
