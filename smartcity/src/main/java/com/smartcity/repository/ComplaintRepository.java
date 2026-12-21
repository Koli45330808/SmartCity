
package com.smartcity.repository;

import com.smartcity.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ComplaintRepository
        extends JpaRepository<Complaint, Long> {

    // Get all complaints submitted by a particular citizen
    List<Complaint> findByCitizenIdOrderByCreatedAtDesc(
            Long citizenId
    );

    // Get all complaints, newest first
    List<Complaint> findAllByOrderByCreatedAtDesc();

    // Get complaints assigned to a particular field officer
    List<Complaint> findByAssignedOfficerIdOrderByCreatedAtDesc(
            Long officerId
    );

    // Find a complaint using its original or completion image filename
    Optional<Complaint> findByOriginalImagePathOrCompletionImagePath(
            String originalImagePath,
            String completionImagePath
    );
}
