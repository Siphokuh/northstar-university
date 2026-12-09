


package za.co.northstar.northstar_api.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

@Service
public class EmailService {

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String senderEmail;

    public EmailService(
            ObjectMapper objectMapper,
            @Value("${resend.api-key:}") String apiKey,
            @Value("${resend.from-email:onboarding@resend.dev}") String senderEmail) {

        this.httpClient = HttpClient.newHttpClient();
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.senderEmail = senderEmail;
    }

    public void sendApplicationReference(
            String recipientEmail,
            String applicantName,
            String reference,
            String programme) {

        try {
            if (apiKey == null || apiKey.isBlank()) {
                throw new IllegalStateException(
                        "Resend API key has not been configured."
                );
            }

            String emailText =
                    "Dear " + applicantName + ",\n\n" +
                    "Thank you for applying to Northstar University.\n\n" +
                    "Your application has been submitted successfully.\n\n" +
                    "Application Reference: " + reference + "\n" +
                    "Programme: " + programme + "\n\n" +
                    "Please keep this reference safe. You will need it " +
                    "to track your application.\n\n" +
                    "Kind regards,\n" +
                    "Northstar University Admissions";

            Map<String, Object> emailData = Map.of(
                    "from", "Northstar University <" + senderEmail + ">",
                    "to", new String[]{recipientEmail},
                    "subject", "Northstar University - Application Confirmation",
                    "text", emailText
            );

            String requestBody =
                    objectMapper.writeValueAsString(emailData);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.resend.com/emails"))
                    .header(
                            HttpHeaders.AUTHORIZATION,
                            "Bearer " + apiKey
                    )
                    .header(
                            HttpHeaders.CONTENT_TYPE,
                            MediaType.APPLICATION_JSON_VALUE
                    )
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() < 200 ||
                    response.statusCode() >= 300) {

                throw new IllegalStateException(
                        "Resend returned HTTP "
                                + response.statusCode()
                                + ". Response: "
                                + response.body()
                );
            }

        } catch (Exception exception) {

            throw new IllegalStateException(
                    "Unable to send application confirmation email: "
                            + exception.getMessage(),
                    exception
            );
        }
    }
}
