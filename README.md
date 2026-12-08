# Northstar University — Admissions & Registration System

A full-stack university admissions and application management system built with Java, Spring Boot, MySQL, HTML, CSS and JavaScript.

Northstar University provides an online platform where prospective students can submit applications, receive application reference numbers, and track their application progress. Administrators can securely manage applications through an administrative dashboard.

---

## 1. Project Overview

Northstar University was developed to demonstrate the design and implementation of a full-stack application using a layered backend architecture, RESTful APIs, database persistence and frontend integration.

The system supports two main users:

**Applicants**
- Register their personal details.
- Submit applications for academic programmes.
- Select email as their notification preference.
- Receive an application reference by email.
- Track their application using their reference number.

**Administrators**
- Access a protected administration dashboard.
- View submitted applications.
- Search and filter applications.
- View application statistics.
- Edit applicant and application information.
- Approve or reject applications.
- Delete applications.
- Refresh application data.

## 2. Key Features

- Applicant registration.
- Application submission.
- Unique application reference generation.
- Email application confirmations.
- Application tracking.
- Administrative authentication.
- Application management (CRUD).
- Application status management.
- Duplicate applicant email protection.
- Request validation.
- Centralised exception handling.
- MySQL database integration.
- RESTful API architecture.

SMS notifications are planned but are not currently configured.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Java 24 | Backend development |
| Spring Boot 4.2 | Backend application framework |
| Spring Web | REST API development |
| Spring Data JPA | Database operations |
| Spring Security | Authentication and access control |
| Hibernate | Object-relational mapping |
| MySQL 8.4 | Relational database |
| Maven | Dependency and build management |
| HTML5 | Frontend structure |
| CSS3 | Frontend styling |
| JavaScript | Frontend functionality |
| Gmail SMTP | Email notifications |
| Git | Version control |
| GitHub | Source code hosting |

The Maven compiler is configured for Java 21 compatibility.

## 4. System Architecture

Northstar follows a layered architecture. Each layer has a specific responsibility.

```text
                 APPLICANT / ADMIN
                        |
                        v
                 FRONTEND LAYER
               HTML / CSS / JavaScript
                        |
                        v
                  REST API LAYER
                    Controllers
                        |
                        v
                  SERVICE LAYER
                  Business Logic
                        |
                        v
                REPOSITORY LAYER
                 Spring Data JPA
                        |
                        v
                   MYSQL DATABASE

                 EMAIL SERVICE
                        |
                        v
                    GMAIL SMTP
```

### Architecture Layers

**Frontend Layer**

Responsible for the user interface and user interaction.

It communicates with the backend through HTTP requests using JavaScript Fetch API.

**Controller Layer**

Receives HTTP requests, validates incoming data and directs requests to the appropriate service methods.

**Service Layer**

Contains the application's business logic, including application submission, reference generation, updating records and notification handling.

**Repository Layer**

Responsible for communicating with the database through Spring Data JPA.

**Entity Layer**

Contains Java classes that represent database entities.

**DTO Layer**

Transfers information between the frontend and backend without exposing database entities directly.

## 5. Understanding DTOs (Data Transfer Objects)

A Data Transfer Object (DTO) is an object used to transfer data between different parts of an application.

Northstar uses DTOs to separate incoming API requests and outgoing API responses from the database entities.

For example, `ApplicationRequest.java` receives the information required to submit an application.

Instead of allowing the frontend to communicate directly with the `Application` database entity, the controller receives an `ApplicationRequest` DTO.

The service then processes the request and saves the appropriate information.

### Why DTOs are important

- They prevent direct exposure of database entities.
- They allow input validation.
- They control which fields users can submit.
- They separate API design from database design.
- They make the application easier to maintain.

### DTOs used in Northstar

| DTO | Responsibility |
|---|---|
| ApplicantRequest | Receives applicant registration details |
| ApplicationRequest | Receives application submission details |
| ApplicationResponse | Returns application information |
| AdminApplicationResponse | Returns application information for administrators |
| ApplicationUpdateRequest | Receives application editing information |
| ApplicationStatusUpdateRequest | Receives application status changes |

## 6. Database Design

Northstar uses MySQL for persistent data storage.

The main entities are:

**Applicant**

Stores applicant information, including personal details and contact information.

**Application**

Stores submitted applications, programme information, application references and application statuses.

**Admin**

Stores administrator account information, including encoded password hashes.

**ApplicationStatus**

Defines the possible application statuses.

### Entity Relationship

An applicant can submit multiple applications.

```text
       APPLICANT
           |
           | 1
           |
           | 
           | Many
           |
       APPLICATION
```

The relationship is implemented using a `@ManyToOne` association in the Application entity.

This allows multiple applications to be associated with one applicant.

Administrator passwords are stored as encoded hashes rather than plain-text passwords.

## 7. Important Spring Boot Annotations

The project uses several Spring and Jakarta annotations.

| Annotation | Purpose |
|---|---|
| @SpringBootApplication | Marks the main Spring Boot application class |
| @RestController | Defines a REST API controller |
| @RequestMapping | Defines a base URL for controller endpoints |
| @GetMapping | Handles HTTP GET requests |
| @PostMapping | Handles HTTP POST requests |
| @PutMapping | Handles HTTP PUT requests |
| @PatchMapping | Handles HTTP PATCH requests |
| @DeleteMapping | Handles HTTP DELETE requests |
| @RequestBody | Converts incoming JSON into a Java object |
| @PathVariable | Extracts values from URL paths |
| @Service | Marks a class as a service component |
| @Repository | Identifies the database access layer |
| @Entity | Maps a Java class to a database entity |
| @Id | Identifies a primary key |
| @GeneratedValue | Configures primary key generation |
| @ManyToOne | Defines a many-to-one database relationship |
| @Transactional | Defines transaction boundaries |
| @Valid | Triggers validation of incoming data |
| @NotBlank | Prevents blank string values |
| @NotNull | Requires a non-null value |
| @Size | Restricts the length of a value |

## 8. REST API Endpoints

The backend exposes RESTful endpoints under:

`http://localhost:8080/api`

### Applicant Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/applicants` | Register an applicant |

### Application Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/applications` | Submit an application |
| GET | `/applications/{reference}` | Track an application |
| GET | `/applications` | Retrieve all applications |
| PUT | `/applications/{reference}` | Update an application |
| PATCH | `/applications/{reference}/status` | Update application status |
| DELETE | `/applications/{reference}` | Delete an application |

Administrative endpoints are protected by authentication.

## 9. Security

Northstar implements Spring Security to protect administrative functionality.

Security features include:

- HTTP Basic authentication for protected administrator operations.
- Password encoding using Spring Security's `PasswordEncoder`.
- Administrator account initialisation.
- Validation of incoming application requests.
- Environment variables for sensitive configuration.
- Separation of API request DTOs from database entities.

The application does not store database or Gmail passwords directly in source code.

## 10. Email Notifications

Northstar integrates Gmail SMTP through Spring Boot Mail.

When an applicant selects email notification:

1. The applicant registers their details.
2. The application is submitted.
3. A unique application reference is generated.
4. The application is saved in the database.
5. The email service attempts to send a confirmation.
6. The API response reports the notification outcome.

Notification outcomes are handled separately from application submission. An email delivery failure does not automatically undo a successfully saved application.

## 11. Project Structure

```text
northstar-api/
│
├── .mvn/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── za/co/northstar/northstar_api/
│   │   │       ├── config/
│   │   │       ├── controller/
│   │   │       ├── dto/
│   │   │       ├── entity/
│   │   │       ├── repository/
│   │   │       ├── service/
│   │   │       └── NorthstarApiApplication.java
│   │   │
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│       ├── java/
│       │   └── za/co/northstar/northstar_api/
│       │       └── NorthstarApiApplicationTests.java
│       │
│       └── resources/
│           └── application-test.properties
│
├── README.md
├── pom.xml
├── mvnw
├── mvnw.cmd
└── .gitignore
```

The frontend files are located in the project's frontend package directory.

## 12. Running the Project Locally

### Prerequisites

Install the following:

- Java Development Kit (JDK).
- MySQL Server.
- Git.
- Maven (or use the included Maven wrapper).
- Visual Studio Code or another Java IDE.

### Step 1: Clone the repository

```bash
git clone https://github.com/Siphokuh/northstar-university.git
```

Navigate into the project:

```bash
cd northstar-university
```

### Step 2: Configure the database

Create a MySQL database named:

```sql
CREATE DATABASE northstar_db;
```

Configure a dedicated MySQL application user and grant it the necessary permissions.

Update the database connection settings to match your local MySQL configuration.

### Step 3: Configure environment variables

The application requires these environment variables:

| Variable | Purpose |
|---|---|
| NORTHSTAR_DB_PASSWORD | MySQL database password |
| NORTHSTAR_MAIL_USERNAME | Gmail sender address |
| NORTHSTAR_MAIL_PASSWORD | Gmail app password |

Never commit actual credentials to GitHub.

### Step 4: Configure application.properties

The application uses environment variables for sensitive values.

Example configuration:

```properties
spring.application.name=northstar-api

spring.datasource.url=jdbc:mysql://127.0.0.1:3307/northstar_db
spring.datasource.username=northstar_app
spring.datasource.password=${NORTHSTAR_DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

server.port=8080

spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=${NORTHSTAR_MAIL_USERNAME}
spring.mail.password=${NORTHSTAR_MAIL_PASSWORD}
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

The database schema must exist and match the JPA entities because Hibernate is configured to validate the schema.

### Step 5: Build the application

On Windows:

```powershell
.\mvnw.cmd clean package
```

Alternatively, if Maven is installed:

```bash
mvn clean package
```

### Step 6: Run the backend

```bash
java -jar target/northstar-api-0.0.1-SNAPSHOT.jar
```

The API runs on:

`http://localhost:8080`

### Step 7: Open the frontend

Open the frontend `index.html` using Visual Studio Code Live Server.

The administrative dashboard is available through `admin.html`.

The frontend API configuration should point to the backend address.

## 13. Testing

The project includes a Spring Boot application context test.

The test profile uses:

`src/test/resources/application-test.properties`

Build and execute the tests with:

```bash
mvn clean test
```

Additional API functionality has been manually tested, including:

- Applicant registration.
- Application submission.
- Application tracking.
- Application updates.
- Application deletion.
- Administrator authentication.
- Email notification delivery.
- Application status updates.

## 14. Configuration and Important Design Decisions

**Why Spring Boot?**

Spring Boot simplifies backend development by providing dependency injection, application configuration, REST API support and integration with Spring Data JPA.

**Why MySQL?**

MySQL provides relational data storage and supports structured relationships between applicants, applications and administrators.

**Why a layered architecture?**

Separating controllers, services, repositories, entities and DTOs improves maintainability, testing and code organisation.

**Why environment variables?**

Environment variables prevent sensitive credentials from being hardcoded into application source files.

**Why separate notification handling?**

Application submission and notification delivery are separate operations. A notification failure should not automatically cause a successfully saved application to be lost.

## 15. Future Improvements

Potential future enhancements include:

- SMS notification integration.
- Improved administrator editing interface.
- More comprehensive automated tests.
- Application reporting and analytics.
- Deployment to a cloud hosting platform.
- Improved API error response consistency.
- Additional role-based access controls.

## 16. Repository

GitHub:

https://github.com/Siphokuh/northstar-university

**Live Demo:** To be added after deployment.

---

## Author

**Siphokuhle Sikhonza**

Bachelor's Degree in Computer Science and Information Technology  
University of KwaZulu-Natal (UKZN)

GitHub: https://github.com/Siphokuh

LinkedIn: https://linkedin.com/in/siphokuhle-sikhonza-220aa7191/

---

*Northstar University — Admissions & Registration System*  
*Developed as a full-stack software engineering portfolio project.*