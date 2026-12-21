
package com.smartcity.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ComplaintRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 150, message = "Title cannot exceed 150 characters")
    private String title;

    @NotBlank(message = "Description is required")
    @Size(max = 2000, message = "Description cannot exceed 2000 characters")
    private String description;

    @NotBlank(message = "Category is required")
    private String category;

    @NotBlank(message = "Location is required")
    @Size(max = 255, message = "Location cannot exceed 255 characters")
    private String location;

    // Citizen's current GPS location
    @DecimalMin(value = "-90.0", message = "Citizen latitude must be at least -90")
    @DecimalMax(value = "90.0", message = "Citizen latitude must not exceed 90")
    private Double citizenLatitude;

    @DecimalMin(value = "-180.0", message = "Citizen longitude must be at least -180")
    @DecimalMax(value = "180.0", message = "Citizen longitude must not exceed 180")
    private Double citizenLongitude;

    // Exact location selected by citizen on the map
    @DecimalMin(value = "-90.0", message = "Problem latitude must be at least -90")
    @DecimalMax(value = "90.0", message = "Problem latitude must not exceed 90")
    private Double problemLatitude;

    @DecimalMin(value = "-180.0", message = "Problem longitude must be at least -180")
    @DecimalMax(value = "180.0", message = "Problem longitude must not exceed 180")
    private Double problemLongitude;

    @Size(max = 20, message = "Priority cannot exceed 20 characters")
    private String priority;

    @Size(max = 100, message = "Ward cannot exceed 100 characters")
    private String ward;

    @Size(max = 100, message = "Department cannot exceed 100 characters")
    private String department;

    public ComplaintRequest() {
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

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getWard() {
        return ward;
    }

    public void setWard(String ward) {
        this.ward = ward;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }
}
