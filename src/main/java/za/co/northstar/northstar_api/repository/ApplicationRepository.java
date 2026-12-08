
package za.co.northstar.northstar_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import za.co.northstar.northstar_api.entity.Application;

import java.util.Optional;
import java.util.List;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    Optional<Application> findByReference(String reference);

    boolean existsByReference(String reference);

    List<Application> findByApplicantId(Long applicantId);

}
