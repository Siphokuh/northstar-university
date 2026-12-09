
// ==========================================
// NORTHSTAR UNIVERSITY
// ADMIN DASHBOARD
// ==========================================

const API_BASE_URL = (
    window.NORTHSTAR_API_URL ||
    "https://northstar-university-1.onrender.com/api"
).replace(/\/+$/, "");

let adminAuthorization = null;
let allApplications = [];


// ==========================================
// 1. PAGINATION STATE
// ==========================================

let currentPage = 1;
let pageSize = 10;
let filteredApplications = [];


// ==========================================
// 2. DOM ELEMENTS
// ==========================================

const loginForm = document.getElementById("loginForm");
const adminLogin = document.getElementById("adminLogin");
const adminDashboard = document.getElementById("adminDashboard");

const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");

const loginStatus = document.getElementById("loginStatus");
const dashboardStatus = document.getElementById("dashboardStatus");

const totalApplications = document.getElementById("totalApplications");
const pendingApplications = document.getElementById("pendingApplications");
const approvedApplications = document.getElementById("approvedApplications");
const rejectedApplications = document.getElementById("rejectedApplications");
const approvalRate = document.getElementById("approvalRate");

// Chart elements
const approvedChartBar = document.getElementById("approvedChartBar");
const pendingChartBar = document.getElementById("pendingChartBar");
const rejectedChartBar = document.getElementById("rejectedChartBar");

const approvedChartCount = document.getElementById("approvedChartCount");
const pendingChartCount = document.getElementById("pendingChartCount");
const rejectedChartCount = document.getElementById("rejectedChartCount");

const chartTotalApplications = document.getElementById("chartTotalApplications");

const applicationsTableBody = document.getElementById("applicationsTableBody");

const refreshApplicationsButton = document.getElementById("refreshApplications");
const logoutButton = document.getElementById("logoutButton");

// Search and filters
const applicationSearch = document.getElementById("applicationSearch");
const statusFilter = document.getElementById("statusFilter");
const programmeFilter = document.getElementById("programmeFilter");
const clearFiltersButton = document.getElementById("clearFilters");
const filterResults = document.getElementById("filterResults");

// Pagination
const pageSizeSelect = document.getElementById("pageSize");
const previousPageButton = document.getElementById("previousPage");
const nextPageButton = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");

// Applicant details
const applicantDetails = document.getElementById("applicantDetails");
const closeApplicantDetailsButton = document.getElementById("closeApplicantDetails");


// ==========================================
// 3. DATE FORMATTING
// ==========================================

function formatDate(dateValue) {

    if (!dateValue) {
        return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-ZA", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}


function formatDateTime(dateValue) {

    if (!dateValue) {
        return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleString("en-ZA", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


// ==========================================
// 4. API REQUEST HELPER
// ==========================================

async function fetchApplications() {

    const response = await fetch(`${API_BASE_URL}/applications`, {
        method: "GET",
        headers: {
            "Authorization": adminAuthorization,
            "Accept": "application/json"
        }
    });

    if (!response.ok) {

        throw new Error(
            response.status === 401 || response.status === 403
                ? "Your session could not be authorised. Please log in again."
                : "Unable to load applications."
        );

    }

    return await response.json();
}


// ==========================================
// 5. LOAD APPLICATIONS
// ==========================================

async function loadApplications() {

    dashboardStatus.textContent = "Loading applications...";

    try {

        const applications = await fetchApplications();

        allApplications = applications;

        updateDashboardStatistics();

        populateProgrammeFilter();

        applyFilters();

        dashboardStatus.textContent = "Applications loaded successfully.";

    } catch (error) {

        dashboardStatus.textContent = error.message;

    }

}


// ==========================================
// 6. UPDATE DASHBOARD STATISTICS
// ==========================================

function updateDashboardStatistics() {

    const total = allApplications.length;

    const pending = allApplications.filter(application =>
        application.status?.toLowerCase() === "pending"
    ).length;

    const approved = allApplications.filter(application =>
        application.status?.toLowerCase() === "approved"
    ).length;

    const rejected = allApplications.filter(application =>
        application.status?.toLowerCase() === "rejected"
    ).length;

    const rate = total === 0
        ? 0
        : (approved / total) * 100;

    totalApplications.textContent = total;
    pendingApplications.textContent = pending;
    approvedApplications.textContent = approved;
    rejectedApplications.textContent = rejected;
    approvalRate.textContent = `${rate.toFixed(1)}%`;

    updateStatusChart(total, approved, pending, rejected);

}


// ==========================================
// 7. UPDATE STATUS BREAKDOWN CHART
// ==========================================

function updateStatusChart(total, approved, pending, rejected) {

    const approvedPercentage = total === 0 ? 0 : (approved / total) * 100;
    const pendingPercentage = total === 0 ? 0 : (pending / total) * 100;
    const rejectedPercentage = total === 0 ? 0 : (rejected / total) * 100;

    approvedChartBar.style.width = `${approvedPercentage}%`;
    approvedChartCount.textContent = approved;

    pendingChartBar.style.width = `${pendingPercentage}%`;
    pendingChartCount.textContent = pending;

    rejectedChartBar.style.width = `${rejectedPercentage}%`;
    rejectedChartCount.textContent = rejected;

    chartTotalApplications.textContent = total;

}


// ==========================================
// 8. POPULATE PROGRAMME FILTER
// ==========================================

function populateProgrammeFilter() {

    const selectedProgramme = programmeFilter.value;

    const programmes = [
        ...new Set(
            allApplications
                .map(application => application.programme)
                .filter(programme => programme)
        )
    ];

    programmes.sort((a, b) => a.localeCompare(b));

    programmeFilter.innerHTML = "";

    const allOption = document.createElement("option");

    allOption.value = "";
    allOption.textContent = "All Programmes";

    programmeFilter.appendChild(allOption);

    programmes.forEach(programme => {

        const option = document.createElement("option");

        option.value = programme;
        option.textContent = programme;

        programmeFilter.appendChild(option);

    });

    if (programmes.includes(selectedProgramme)) {
        programmeFilter.value = selectedProgramme;
    }

}


// ==========================================
// 9. APPLY SEARCH AND FILTERS
// ==========================================

function applyFilters() {

    const searchTerm = applicationSearch.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value.toLowerCase();
    const selectedProgramme = programmeFilter.value.toLowerCase();

    filteredApplications = allApplications.filter(application => {

        const fullName =
            `${application.firstName || ""} ${application.lastName || ""}`
                .toLowerCase();

        const email = (application.email || "").toLowerCase();
        const reference = (application.reference || "").toLowerCase();
        const programme = (application.programme || "").toLowerCase();
        const status = (application.status || "").toLowerCase();

        const matchesSearch =
            fullName.includes(searchTerm) ||
            email.includes(searchTerm) ||
            reference.includes(searchTerm);

        const matchesStatus =
            selectedStatus === "" || status === selectedStatus;

        const matchesProgramme =
            selectedProgramme === "" || programme === selectedProgramme;

        return matchesSearch && matchesStatus && matchesProgramme;

    });

    currentPage = 1;

    updatePagination();

}


// ==========================================
// 10. UPDATE PAGINATION
// ==========================================

function updatePagination() {

    const totalPages = Math.max(
        1,
        Math.ceil(filteredApplications.length / pageSize)
    );

    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;

    const applicationsForCurrentPage =
        filteredApplications.slice(startIndex, endIndex);

    displayApplications(applicationsForCurrentPage);

    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

    previousPageButton.disabled = currentPage === 1;
    nextPageButton.disabled = currentPage === totalPages;

    if (filteredApplications.length === 0) {

        filterResults.textContent =
            `Showing 0 matching applications out of ${allApplications.length}.`;

    } else {

        filterResults.textContent =
            `Showing ${startIndex + 1}-${Math.min(endIndex, filteredApplications.length)} of ${filteredApplications.length} matching applications.`;

    }

}


// ==========================================
// 11. DISPLAY APPLICATIONS
// ==========================================

function displayApplications(applications) {

    applicationsTableBody.innerHTML = "";

    const tableHead = document.querySelector("table thead");

    tableHead.innerHTML = `
        <tr>
            <th>Reference</th>
            <th>Applicant Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Date of Birth</th>
            <th>Programme</th>
            <th>Submitted</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
    `;

    if (applications.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 9;
        cell.textContent = "No matching applications found.";

        row.appendChild(cell);
        applicationsTableBody.appendChild(row);

        return;

    }

    applications.forEach(application => {

        const row = document.createElement("tr");

        const referenceCell = document.createElement("td");
        referenceCell.textContent = application.reference || "N/A";
        row.appendChild(referenceCell);

        const nameCell = document.createElement("td");
        nameCell.textContent =
            `${application.firstName || ""} ${application.lastName || ""}`.trim() || "N/A";
        row.appendChild(nameCell);

        const emailCell = document.createElement("td");
        emailCell.textContent = application.email || "N/A";
        row.appendChild(emailCell);

        const phoneCell = document.createElement("td");
        phoneCell.textContent = application.phone || "N/A";
        row.appendChild(phoneCell);

        const dobCell = document.createElement("td");
        dobCell.textContent = formatDate(application.dateOfBirth);
        row.appendChild(dobCell);

        const programmeCell = document.createElement("td");
        programmeCell.textContent = application.programme || "N/A";
        row.appendChild(programmeCell);

        const submittedCell = document.createElement("td");
        submittedCell.textContent = formatDate(application.createdAt);
        row.appendChild(submittedCell);

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        const normalisedStatus =
            (application.status || "pending").toLowerCase();

        statusBadge.className = `status status-${normalisedStatus}`;
        statusBadge.textContent = application.status || "Pending";

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        // VIEW DETAILS
        const viewButton = document.createElement("button");

        viewButton.type = "button";
        viewButton.textContent = "View Details";
        viewButton.className = "secondary-button";

        viewButton.addEventListener("click", () => {
            displayApplicantDetails(application);
        });

        actionCell.appendChild(viewButton);

        // EDIT APPLICATION
        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "primary-button";

        editButton.addEventListener("click", () => {
            editApplication(application);
        });

        actionCell.appendChild(editButton);

        // DELETE APPLICATION
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "danger-button";

        deleteButton.addEventListener("click", () => {
            deleteApplication(application);
        });

        actionCell.appendChild(deleteButton);

        // APPROVE AND REJECT
        if (normalisedStatus === "pending") {

            const approveButton = document.createElement("button");

            approveButton.type = "button";
            approveButton.textContent = "Approve";
            approveButton.className = "primary-button";

            approveButton.addEventListener("click", () => {
                updateApplicationStatus(application.reference, "Approved");
            });

            const rejectButton = document.createElement("button");

            rejectButton.type = "button";
            rejectButton.textContent = "Reject";
            rejectButton.className = "danger-button";

            rejectButton.addEventListener("click", () => {
                updateApplicationStatus(application.reference, "Rejected");
            });

            actionCell.appendChild(approveButton);
            actionCell.appendChild(rejectButton);

        }

        row.appendChild(actionCell);
        applicationsTableBody.appendChild(row);

    });

}


// ==========================================
// 12. DISPLAY APPLICANT DETAILS
// ==========================================

function displayApplicantDetails(application) {

    document.getElementById("detailFullName").textContent =
        `${application.firstName || ""} ${application.lastName || ""}`.trim() || "N/A";

    document.getElementById("detailDateOfBirth").textContent =
        formatDate(application.dateOfBirth);

    document.getElementById("detailEmail").textContent =
        application.email || "N/A";

    document.getElementById("detailPhone").textContent =
        application.phone || "N/A";

    document.getElementById("detailReference").textContent =
        application.reference || "N/A";

    document.getElementById("detailProgramme").textContent =
        application.programme || "N/A";

    document.getElementById("detailStatus").textContent =
        application.status || "N/A";

    document.getElementById("detailCreatedAt").textContent =
        formatDateTime(application.createdAt);

    document.getElementById("detailUpdatedAt").textContent =
        formatDateTime(application.updatedAt);

    document.getElementById("detailNotes").textContent =
        application.notes || "No additional notes provided.";

    applicantDetails.hidden = false;

    applicantDetails.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// ==========================================
// 13. EDIT APPLICATION
// ==========================================

async function editApplication(application) {

    const firstName = window.prompt(
        "Enter first name:",
        application.firstName || ""
    );

    if (firstName === null) return;

    const lastName = window.prompt(
        "Enter last name:",
        application.lastName || ""
    );

    if (lastName === null) return;

    const email = window.prompt(
        "Enter email address:",
        application.email || ""
    );

    if (email === null) return;

    const phone = window.prompt(
        "Enter phone number:",
        application.phone || ""
    );

    if (phone === null) return;

    const dateOfBirth = window.prompt(
        "Enter date of birth (YYYY-MM-DD):",
        application.dateOfBirth || ""
    );

    if (dateOfBirth === null) return;

    const programme = window.prompt(
        "Enter programme:",
        application.programme || ""
    );

    if (programme === null) return;

    const notes = window.prompt(
        "Enter application notes:",
        application.notes || ""
    );

    if (notes === null) return;

    const updatedData = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        dateOfBirth: dateOfBirth.trim(),
        programme: programme.trim(),
        notes: notes.trim()
    };

    if (
        !updatedData.firstName ||
        !updatedData.lastName ||
        !updatedData.email ||
        !updatedData.phone ||
        !updatedData.dateOfBirth ||
        !updatedData.programme
    ) {

        dashboardStatus.textContent =
            "Please complete all required fields.";

        return;

    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(updatedData.dateOfBirth)) {

        dashboardStatus.textContent =
            "Date of birth must use YYYY-MM-DD format.";

        return;

    }

    dashboardStatus.textContent = "Saving application changes...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/applications/${encodeURIComponent(application.reference)}`,
            {
                method: "PUT",

                headers: {
                    "Authorization": adminAuthorization,
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },

                body: JSON.stringify(updatedData)
            }
        );

        if (!response.ok) {

            const errorData = await response.json().catch(() => ({}));

            throw new Error(
                errorData.message ||
                errorData.error ||
                "Unable to update application."
            );

        }

        dashboardStatus.textContent =
            "Application updated successfully.";

        await loadApplications();

    } catch (error) {

        dashboardStatus.textContent = error.message;

    }

}


// ==========================================
// 14. DELETE APPLICATION
// ==========================================

async function deleteApplication(application) {

    const confirmed = window.confirm(
        `Are you sure you want to delete application ${application.reference}?\n\n` +
        `Applicant: ${application.firstName} ${application.lastName}\n\n` +
        "This action cannot be undone. The applicant record itself will remain."
    );

    if (!confirmed) {
        return;
    }

    dashboardStatus.textContent = "Deleting application...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/applications/${encodeURIComponent(application.reference)}`,
            {
                method: "DELETE",

                headers: {
                    "Authorization": adminAuthorization,
                    "Accept": "application/json"
                }
            }
        );

        if (!response.ok) {

            throw new Error("Unable to delete application.");

        }

        applicantDetails.hidden = true;

        dashboardStatus.textContent =
            "Application deleted successfully.";

        await loadApplications();

    } catch (error) {

        dashboardStatus.textContent = error.message;

    }

}


// ==========================================
// 15. UPDATE APPLICATION STATUS
// ==========================================

async function updateApplicationStatus(reference, newStatus) {

    const confirmed = window.confirm(
        `Are you sure you want to ${newStatus.toLowerCase()} this application?`
    );

    if (!confirmed) {
        return;
    }

    dashboardStatus.textContent = "Updating application status...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/applications/${encodeURIComponent(reference)}/status`,
            {
                method: "PATCH",

                headers: {
                    "Authorization": adminAuthorization,
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },

                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update application status.");
        }

        dashboardStatus.textContent =
            `Application ${newStatus.toLowerCase()} successfully.`;

        await loadApplications();

    } catch (error) {

        dashboardStatus.textContent = error.message;

    }

}


// ==========================================
// 16. ADMIN LOGIN
// ==========================================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    loginStatus.textContent = "Signing in...";

    const email = adminEmail.value.trim();
    const password = adminPassword.value;

    adminAuthorization = "Basic " + btoa(`${email}:${password}`);

    try {

        const applications = await fetchApplications();

        allApplications = applications;

        adminLogin.hidden = true;
        adminDashboard.hidden = false;

        loginForm.reset();

        loginStatus.textContent = "";

        updateDashboardStatistics();

        populateProgrammeFilter();

        currentPage = 1;

        applyFilters();

        dashboardStatus.textContent =
            "Welcome to the administration portal.";

    } catch (error) {

        adminAuthorization = null;

        loginStatus.textContent =
            error.message === "Your session could not be authorised. Please log in again."
                ? "Incorrect email address or password."
                : error.message;

    }

});


// ==========================================
// 17. SEARCH AND FILTER EVENTS
// ==========================================

applicationSearch.addEventListener("input", function () {
    applyFilters();
});

statusFilter.addEventListener("change", function () {
    applyFilters();
});

programmeFilter.addEventListener("change", function () {
    applyFilters();
});


// ==========================================
// 18. CLEAR FILTERS
// ==========================================

clearFiltersButton.addEventListener("click", function () {

    applicationSearch.value = "";
    statusFilter.value = "";
    programmeFilter.value = "";

    applyFilters();

    dashboardStatus.textContent = "All filters have been cleared.";

});


// ==========================================
// 19. CHANGE PAGE SIZE
// ==========================================

pageSizeSelect.addEventListener("change", function () {

    pageSize = Number(pageSizeSelect.value);

    currentPage = 1;

    updatePagination();

});


// ==========================================
// 20. PREVIOUS PAGE
// ==========================================

previousPageButton.addEventListener("click", function () {

    if (currentPage > 1) {

        currentPage--;

        updatePagination();

    }

});


// ==========================================
// 21. NEXT PAGE
// ==========================================

nextPageButton.addEventListener("click", function () {

    const totalPages = Math.max(
        1,
        Math.ceil(filteredApplications.length / pageSize)
    );

    if (currentPage < totalPages) {

        currentPage++;

        updatePagination();

    }

});


// ==========================================
// 22. REFRESH APPLICATIONS
// ==========================================

refreshApplicationsButton.addEventListener("click", function () {
    loadApplications();
});


// ==========================================
// 23. CLOSE APPLICANT DETAILS
// ==========================================

closeApplicantDetailsButton.addEventListener("click", function () {
    applicantDetails.hidden = true;
});


// ==========================================
// 24. ADMIN LOGOUT
// ==========================================

logoutButton.addEventListener("click", function () {

    adminAuthorization = null;

    allApplications = [];
    filteredApplications = [];

    currentPage = 1;
    pageSize = 10;

    adminDashboard.hidden = true;
    adminLogin.hidden = false;
    applicantDetails.hidden = true;

    loginForm.reset();

    applicationSearch.value = "";
    statusFilter.value = "";

    programmeFilter.innerHTML = `
        <option value="">All Programmes</option>
    `;

    pageSizeSelect.value = "10";

    pageInfo.textContent = "Page 1 of 1";

    previousPageButton.disabled = true;
    nextPageButton.disabled = true;

    totalApplications.textContent = "0";
    pendingApplications.textContent = "0";
    approvedApplications.textContent = "0";
    rejectedApplications.textContent = "0";
    approvalRate.textContent = "0%";

    updateStatusChart(0, 0, 0, 0);

    applicationsTableBody.innerHTML = "";

    filterResults.textContent = "Showing all applications.";

    dashboardStatus.textContent = "";

    loginStatus.textContent = "You have been logged out successfully.";

});
