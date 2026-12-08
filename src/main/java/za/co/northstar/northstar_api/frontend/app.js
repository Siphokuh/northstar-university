


// ==========================================
// NORTHSTAR UNIVERSITY
// API CONFIGURATION
// ==========================================

// Local development uses localhost.
// Production will use the deployed backend URL.
const API_BASE_URL = (
    window.NORTHSTAR_API_URL || "http://localhost:8080/api"
).replace(/\/+$/, "");


// ==========================================
// 1. APPLICANT REGISTRATION
// ==========================================

const applicantForm = document.getElementById("applicantForm");
const formStatus = document.getElementById("formStatus");

if (applicantForm) {
    applicantForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const submitButton = applicantForm.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const applicantData = {
            firstName: document.getElementById("firstName").value.trim(),
            lastName: document.getElementById("lastName").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim()
        };

        const dateOfBirth = document.getElementById("dateOfBirth").value;

        if (dateOfBirth) {
            applicantData.dateOfBirth = dateOfBirth;
        }

        const programme = document.getElementById("programme").value;

        const selectedNotification = document.querySelector(
            'input[name="notificationPreference"]:checked'
        );

        try {
            if (!selectedNotification) {
                throw new Error("Please select a notification preference.");
            }

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";
            }

            formStatus.textContent = "Registering your details...";
            formStatus.style.color = "#A8C9A9";

            // STEP 1: Register applicant
            const applicantResponse = await fetch(
                `${API_BASE_URL}/applicants`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(applicantData)
                }
            );

            const applicantResult = await applicantResponse.json();

            if (!applicantResponse.ok) {
                throw new Error(
                    applicantResult.message ||
                    applicantResult.error ||
                    "Could not register your details."
                );
            }

            // STEP 2: Prepare application information
            const applicationData = {
                applicantId: applicantResult.id,
                programme: programme,
                notificationPreference: selectedNotification.value
            };

            formStatus.textContent = "Submitting your application...";

            // STEP 3: Submit application
            const applicationResponse = await fetch(
                `${API_BASE_URL}/applications`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(applicationData)
                }
            );

            const applicationResult = await applicationResponse.json();

            if (!applicationResponse.ok) {
                throw new Error(
                    applicationResult.message ||
                    applicationResult.error ||
                    "Could not submit your application."
                );
            }

            // STEP 4: Display application confirmation
            const reference = applicationResult.reference;

            const notificationMessage =
                applicationResult.notificationMessage ||
                "Please keep your application reference safe.";

            formStatus.textContent =
                "APPLICATION SUBMITTED SUCCESSFULLY!\n\n" +
                "Your application reference is:\n" +
                reference +
                "\n\n" +
                notificationMessage +
                "\n\n" +
                "Please keep this reference safe so you can track your application.";

            formStatus.style.color = "#A8C9A9";
            formStatus.style.whiteSpace = "pre-line";

            applicantForm.reset();

        } catch (error) {
            console.error("Registration error:", error);

            formStatus.textContent =
                error.message || "Something went wrong. Please try again.";

            formStatus.style.color = "#F0A0A0";

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Submit Application";
            }
        }
    });
}


// ==========================================
// 2. APPLICATION TRACKING
// ==========================================

const trackingForm = document.getElementById("trackingForm");
const trackingStatus = document.getElementById("trackingStatus");

if (trackingForm) {
    trackingForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const reference = document
            .getElementById("reference")
            .value.trim()
            .toUpperCase();

        try {
            trackingStatus.textContent = "Searching for your application...";
            trackingStatus.style.color = "#A8C9A9";

            const response = await fetch(
                `${API_BASE_URL}/applications/${encodeURIComponent(reference)}`
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    result.error ||
                    "Application not found. Please check your reference."
                );
            }

            trackingStatus.innerHTML = `
                <strong>Application found!</strong><br><br>
                Reference: <strong>${result.reference}</strong><br>
                Programme: <strong>${result.programme}</strong><br>
                Current status: <strong>${result.status}</strong>
            `;

            trackingStatus.style.color = "#A8C9A9";

        } catch (error) {
            console.error("Tracking error:", error);

            trackingStatus.textContent =
                error.message || "Unable to retrieve your application.";

            trackingStatus.style.color = "#F0A0A0";
        }
    });
}
