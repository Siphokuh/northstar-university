
package za.co.northstar.northstar_api.dto;

import jakarta.validation.constraints.NotNull;

import za.co.northstar.northstar_api.entity.ApplicationStatus;

public class ApplicationStatusUpdateRequest {

    @NotNull(message = "Application status is required.")
    private ApplicationStatus status;

    public ApplicationStatusUpdateRequest() {
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
    }
}
