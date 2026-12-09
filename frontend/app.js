
// ==========================================
// NORTHSTAR UNIVERSITY
// API CONFIGURATION
// ==========================================

// Connect to the deployed Spring Boot backend.
const API_BASE_URL = (
    window.NORTHSTAR_API_URL ||
    "https://northstar-university-1.onrender.com/api"
).replace(/\/+$/, "");


// ==========================================
// HELPER FUNCTIONS
// ==========================================

async function readResponse(response) {
    const text = await response.text();

    if (!text) {
        return {};
    }

    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

function displayMessage(element, message, isError = false) {
    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#F0A0A0" : "#A8C9A9";
    element.style.whiteSpace = "pre-line";
}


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
            phone: document.getElementById("phone").value.trim(),
            dateOfBirth: document.getElementById("dateOfBirth").value
        };

        const programme = document.getElementById("programme").value;

        const selectedNotification = document.querySelector(
            'input[name="notificationPreference"]:checked'
        );

        try {

            if (!selectedNotification) {
                throw new Error(
                    "Please select a notification preference."
                );
            }

            if (!programme) {
                throw new Error(
                    "Please select a programme."
                );
            }

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";
            }

            displayMessage(
                formStatus,
                "Registering your details..."
            );

            // STEP 1: REGISTER APPLICANT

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

            const applicantResult = await readResponse(
                applicantResponse
            );

            if (!applicantResponse.ok) {
                throw new Error(
                    applicantResult.message ||
                    applicantResult.error ||
                    "Could not register your details."
                );
            }

            // STEP 2: PREPARE APPLICATION

            const applicationData = {
                applicantId: applicantResult.id,
                programme: programme,
                notificationPreference: selectedNotification.value
            };

            displayMessage(
                formStatus,
                "Submitting your application..."
            );

            // STEP 3: SUBMIT APPLICATION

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

            const applicationResult = await readResponse(
                applicationResponse
            );

            if (!applicationResponse.ok) {
                throw new Error(
                    applicationResult.message ||
                    applicationResult.error ||
                    "Could not submit your application."
                );
            }

            // STEP 4: DISPLAY CONFIRMATION

            const reference = applicationResult.reference;

            const notificationMessage =
                applicationResult.notificationMessage ||
                "Please keep your application reference safe.";

            const successMessage =
                "APPLICATION SUBMITTED SUCCESSFULLY!\n\n" +
                "Your application reference is:\n" +
                reference +
                "\n\n" +
                notificationMessage +
                "\n\n" +
                "Use this reference to track your application.";

            displayMessage(
                formStatus,
                successMessage
            );

            applicantForm.reset();

        } catch (error) {

            console.error("Registration error:", error);

            displayMessage(
                formStatus,
                error.message || "Something went wrong. Please try again.",
                true
            );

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

        if (!reference) {
            displayMessage(
                trackingStatus,
                "Please enter your application reference.",
                true
            );
            return;
        }

        try {

            displayMessage(
                trackingStatus,
                "Searching for your application..."
            );

            // REQUEST APPLICATION DETAILS

            const response = await fetch(
                `${API_BASE_URL}/applications/${encodeURIComponent(reference)}`
            );

            const result = await readResponse(response);

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    result.error ||
                    "Application not found. Please check your reference."
                );
            }

            // DISPLAY APPLICATION DETAILS SAFELY

            trackingStatus.replaceChildren();

            const details = [
                ["Reference", result.reference],
                ["Programme", result.programme],
                ["Application status", result.status]
            ];

            const heading = document.createElement("strong");
            heading.textContent = "Application found!";
            trackingStatus.appendChild(heading);

            details.forEach(([label, value]) => {

                const paragraph = document.createElement("p");
                const labelElement = document.createElement("strong");

                labelElement.textContent = `${label}: `;

                paragraph.appendChild(labelElement);
                paragraph.appendChild(
                    document.createTextNode(value || "Not available")
                );

                trackingStatus.appendChild(paragraph);
            });

            trackingStatus.style.color = "#A8C9A9";

        } catch (error) {

            console.error("Tracking error:", error);

            displayMessage(
                trackingStatus,
                error.message || "Unable to retrieve your application.",
                true
            );
        }
    });
}


// ==========================================
// 3. API CONNECTION CHECK
// ==========================================

console.log(
    "Northstar University API configured:",
    API_BASE_URL
);
