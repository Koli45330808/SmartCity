
package com.smartcity.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String location;

    // Citizen's current GPS location
    @Column
    private Double citizenLatitude;

    @Column
    private Double citizenLongitude;

    // Exact location of the reported problem
    @Column
    private Double problemLatitude;

    @Column
    private Double problemLongitude;

    @Column(nullable = false)
    private String status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "citizen_id", nullable = false)
    private User citizen;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_officer_id")
    private User assignedOfficer;

    @Column(length = 1000)
    private String rejectionReason;

    @Column
    private String originalImagePath;

    @Column
    private String completionImagePath;

    @Column(length = 2000)
    private String completionNotes;

    @Column
    private LocalDateTime completionSubmittedAt;

    @Column(length = 1000)
    private String completionReviewReason;

    @Column
    private LocalDateTime completionApprovedAt;

    @Column(length = 2000)
    private String adminResubmissionNotes;

    @Column(length = 20)
    private String priority;

    @Column(length = 100)
    private String department;

    @Column(length = 100)
    private String ward;

    @Column(length = 500)
    private String aiPriorityReason;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
        if (priority == null || priority.isBlank()) {
            priority = "MEDIUM";
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public Double getCitizenLatitude() {
        return citizenLatitude;
    }

    public void setCitizenLatitude(Double citizenLatitude) {
        this.citizenLatitude = citizenLatitude;
    }

    public Double getCitizenLongitude() {
        return citizenLongitude;
    }

    public void setCitizenLongitude(Double citizenLongitude) {
        this.citizenLongitude = citizenLongitude;
    }

    public Double getProblemLatitude() {
        return problemLatitude;
    }

    public void setProblemLatitude(Double problemLatitude) {
        this.problemLatitude = problemLatitude;
    }

    public Double getProblemLongitude() {
        return problemLongitude;
    }

    public void setProblemLongitude(Double problemLongitude) {
        this.problemLongitude = problemLongitude;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public User getCitizen() {
        return citizen;
    }

    public void setCitizen(User citizen) {
        this.citizen = citizen;
    }

    public User getAssignedOfficer() {
        return assignedOfficer;
    }

    public void setAssignedOfficer(User assignedOfficer) {
        this.assignedOfficer = assignedOfficer;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public String getOriginalImagePath() {
        return originalImagePath;
    }

    public void setOriginalImagePath(String originalImagePath) {
        this.originalImagePath = originalImagePath;
    }

    public String getCompletionImagePath() {
        return completionImagePath;
    }

    public void setCompletionImagePath(String completionImagePath) {
        this.completionImagePath = completionImagePath;
    }

    public String getCompletionNotes() {
        return completionNotes;
    }

    public void setCompletionNotes(String completionNotes) {
        this.completionNotes = completionNotes;
    }

    public LocalDateTime getCompletionSubmittedAt() {
        return completionSubmittedAt;
    }

    public void setCompletionSubmittedAt(LocalDateTime completionSubmittedAt) {
        this.completionSubmittedAt = completionSubmittedAt;
    }

    public String getCompletionReviewReason() {
        return completionReviewReason;
    }

    public void setCompletionReviewReason(String completionReviewReason) {
        this.completionReviewReason = completionReviewReason;
    }

    public LocalDateTime getCompletionApprovedAt() {
        return completionApprovedAt;
    }

    public void setCompletionApprovedAt(LocalDateTime completionApprovedAt) {
        this.completionApprovedAt = completionApprovedAt;
    }

    public String getAdminResubmissionNotes() {
        return adminResubmissionNotes;
    }

    public void setAdminResubmissionNotes(String adminResubmissionNotes) {
        this.adminResubmissionNotes = adminResubmissionNotes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getWard() {
        return ward;
    }

    public void setWard(String ward) {
        this.ward = ward;
    }

    public String getAiPriorityReason() {
        return aiPriorityReason;
    }

    public void setAiPriorityReason(String aiPriorityReason) {
        this.aiPriorityReason = aiPriorityReason;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
