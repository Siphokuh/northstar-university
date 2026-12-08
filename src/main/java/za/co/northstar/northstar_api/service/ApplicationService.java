


package za.co.northstar.northstar_api.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import za.co.northstar.northstar_api.dto.ApplicationRequest;
import za.co.northstar.northstar_api.dto.ApplicationResponse;
import za.co.northstar.northstar_api.dto.ApplicationStatusUpdateRequest;
import za.co.northstar.northstar_api.dto.ApplicationUpdateRequest;
import za.co.northstar.northstar_api.dto.AdminApplicationResponse;

import za.co.northstar.northstar_api.entity.Applicant;
import za.co.northstar.northstar_api.entity.Application;
import za.co.northstar.northstar_api.entity.ApplicationStatus;

import za.co.northstar.northstar_api.repository.ApplicantRepository;
import za.co.northstar.northstar_api.repository.ApplicationRepository;

import java.util.List;
import java.util.UUID;

@Service
public class ApplicationService {

    private static final Logger logger =
            LoggerFactory.getLogger(ApplicationService.class);

    private final ApplicationRepository applicationRepository;
    private final ApplicantRepository applicantRepository;
    private final EmailService emailService;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            ApplicantRepository applicantRepository,
            EmailService emailService) {

        this.applicationRepository = applicationRepository;
        this.applicantRepository = applicantRepository;
        this.emailService = emailService;
    }

    // CREATE: Submit a new application
    public ApplicationResponse submitApplication(ApplicationRequest request) {

        Applicant applicant = applicantRepository.findById(request.getApplicantId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Applicant not found with ID: " + request.getApplicantId()
                        )
                );

        // Capture applicant details before saving
        String applicantName =
                applicant.getFirstName() + " " + applicant.getLastName();

        String applicantEmail = applicant.getEmail();

        String reference;

        do {
            reference = "NSU-" +
                    UUID.randomUUID()
                            .toString()
                            .substring(0, 8)
                            .toUpperCase();

        } while (applicationRepository.existsByReference(reference));

        Application application = new Application();

        application.setReference(reference);
        application.setApplicant(applicant);
        application.setProgramme(request.getProgramme());
        application.setNotes(request.getNotes());
        application.setStatus(ApplicationStatus.Pending);

        // Save application first. Repository save commits its transaction.
        Application savedApplication =
                applicationRepository.save(application);

        // Prepare the response with the generated reference
        ApplicationResponse response = convertToResponse(savedApplication);

        // Attempt the selected notification after saving
        String preference = request.getNotificationPreference()
                .trim()
                .toUpperCase();

        if ("EMAIL".equals(preference)) {

            try {
                emailService.sendApplicationReference(
                        applicantEmail,
                        applicantName,
                        reference,
                        request.getProgramme()
                );

                response.setNotificationStatus("SENT");
                response.setNotificationMessage(
                        "Your application reference was sent to your email address."
                );

            } catch (Exception exception) {

                logger.error(
                        "Application was saved, but email delivery failed for reference {}",
                        reference,
                        exception
                );

                response.setNotificationStatus("FAILED");
                response.setNotificationMessage(
                        "Your application was saved, but we could not send the confirmation email. Please keep your reference."
                );
            }

        } else if ("SMS".equals(preference)) {

            response.setNotificationStatus("NOT_CONFIGURED");
            response.setNotificationMessage(
                    "Your application was saved. SMS delivery is not configured yet. Please keep your reference."
            );

        } else {

            response.setNotificationStatus("NOT_SENT");
            response.setNotificationMessage(
                    "Your application was saved, but the notification preference was not recognised. Please keep your reference."
            );
        }

        return response;
    }

    // READ: Public application tracking
    @Transactional(readOnly = true)
    public ApplicationResponse trackApplication(String reference) {

        Application application = applicationRepository
                .findByReference(reference.trim())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "No application found with reference: " + reference
                        )
                );

        return convertToResponse(application);
    }

    // READ: Retrieve all applications for administrators
    @Transactional(readOnly = true)
    public List<AdminApplicationResponse> getAllApplications() {

        return applicationRepository.findAll()
                .stream()
                .map(this::convertToAdminResponse)
                .toList();
    }

    // UPDATE: Edit applicant and application details
    @Transactional
    public AdminApplicationResponse updateApplication(
            String reference,
            ApplicationUpdateRequest request) {

        Application application = applicationRepository
                .findByReference(reference.trim())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "No application found with reference: " + reference
                        )
                );

        Applicant applicant = application.getApplicant();

        // Prevent duplicate email addresses
        if (applicantRepository.existsByEmailAndIdNot(
                request.getEmail().trim(),
                applicant.getId())) {

            throw new IllegalArgumentException(
                    "This email address is already registered to another applicant."
            );
        }

        // Update applicant information
        applicant.setFirstName(request.getFirstName().trim());
        applicant.setLastName(request.getLastName().trim());
        applicant.setEmail(request.getEmail().trim());
        applicant.setPhone(request.getPhone().trim());
        applicant.setDateOfBirth(request.getDateOfBirth());

        // Update application information
        application.setProgramme(request.getProgramme().trim());
        application.setNotes(request.getNotes());

        applicantRepository.save(applicant);

        Application updatedApplication =
                applicationRepository.save(application);

        return convertToAdminResponse(updatedApplication);
    }

    // UPDATE: Change application status
    @Transactional
    public ApplicationResponse updateApplicationStatus(
            String reference,
            ApplicationStatusUpdateRequest request) {

        Application application = applicationRepository
                .findByReference(reference.trim())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "No application found with reference: " + reference
                        )
                );

        application.setStatus(request.getStatus());

        Application updatedApplication = applicationRepository.save(application);

        return convertToResponse(updatedApplication);
    }

    // DELETE: Remove an application
    @Transactional
    public void deleteApplication(String reference) {

        Application application = applicationRepository
                .findByReference(reference.trim())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "No application found with reference: " + reference
                        )
                );

        applicationRepository.delete(application);
    }

    // Convert entity into public response DTO
    private ApplicationResponse convertToResponse(Application application) {

        return new ApplicationResponse(
                application.getId(),
                application.getReference(),
                application.getApplicant().getId(),
                application.getProgramme(),
                application.getNotes(),
                application.getStatus().name(),
                application.getCreatedAt(),
                application.getUpdatedAt()
        );
    }

    // Convert entity into administrator response DTO
    private AdminApplicationResponse convertToAdminResponse(
            Application application) {

        Applicant applicant = application.getApplicant();

        return new AdminApplicationResponse(
                application.getId(),
                application.getReference(),
                applicant.getId(),
                applicant.getFirstName(),
                applicant.getLastName(),
                applicant.getEmail(),
                applicant.getPhone(),
                applicant.getDateOfBirth(),
                application.getProgramme(),
                application.getNotes(),
                application.getStatus().name(),
                application.getCreatedAt(),
                application.getUpdatedAt()
        );
    }
}
