

package za.co.northstar.northstar_api.dto;

import java.time.LocalDateTime;

public class ApplicationResponse {

    private Long id;
    private String reference;
    private Long applicantId;
    private String programme;
    private String notes;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Notification information
    private String notificationStatus;
    private String notificationMessage;

    public ApplicationResponse(
            Long id,
            String reference,
            Long applicantId,
            String programme,
            String notes,
            String status,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.id = id;
        this.reference = reference;
        this.applicantId = applicantId;
        this.programme = programme;
        this.notes = notes;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() {
        return id;
    }

    public String getReference() {
        return reference;
    }

    public Long getApplicantId() {
        return applicantId;
    }

    public String getProgramme() {
        return programme;
    }

    public String getNotes() {
        return notes;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public String getNotificationStatus() {
        return notificationStatus;
    }

    public String getNotificationMessage() {
        return notificationMessage;
    }

    public void setNotificationStatus(String notificationStatus) {
        this.notificationStatus = notificationStatus;
    }

    public void setNotificationMessage(String notificationMessage) {
        this.notificationMessage = notificationMessage;
    }
}
