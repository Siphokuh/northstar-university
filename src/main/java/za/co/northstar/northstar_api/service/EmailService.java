
package za.co.northstar.northstar_api.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendApplicationReference(
            String recipientEmail,
            String applicantName,
            String reference,
            String programme) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(recipientEmail);
        message.setSubject("Northstar University - Application Confirmation");

        message.setText(
                "Dear " + applicantName + ",\n\n" +
                "Thank you for applying to Northstar University.\n\n" +
                "Your application has been submitted successfully.\n\n" +
                "Application Reference: " + reference + "\n" +
                "Programme: " + programme + "\n\n" +
                "Please keep this reference safe. You will need it " +
                "to track your application.\n\n" +
                "Kind regards,\n" +
                "Northstar University Admissions"
        );

        mailSender.send(message);
    }
}
