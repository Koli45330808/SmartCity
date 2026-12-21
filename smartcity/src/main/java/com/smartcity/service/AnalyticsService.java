package com.smartcity.service;

import com.smartcity.entity.Complaint;
import com.smartcity.enums.Role;
import com.smartcity.repository.ComplaintRepository;
import com.smartcity.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    public record StatusBreakdown(String name, String status, long value) {}

    public record MonthlyTrend(String month, long total, long resolved, long pending) {}

    public record GroupPerformance(
            String name,
            long total,
            long pending,
            long inProgress,
            long resolved,
            int resolutionRate
    ) {}

    public record PriorityBreakdown(String priority, long count) {}

    public record AnalyticsSummary(
            long totalComplaints,
            long pendingCount,
            long inProgressCount,
            long awaitingCitizenCount,
            long resolvedCount,
            long rejectedCount,
            int resolutionRate,
            double avgResolutionHours,
            long activeOfficersCount,
            List<StatusBreakdown> statusDistribution,
            List<MonthlyTrend> monthlyTrends,
            List<GroupPerformance> departmentPerformance,
            List<GroupPerformance> wardAnalysis,
            List<PriorityBreakdown> priorityBreakdown
    ) {}

    private static final DateTimeFormatter MONTH_FMT = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;

    public AnalyticsService(
            ComplaintRepository complaintRepository,
            UserRepository userRepository
    ) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public AnalyticsSummary getAnalytics(String monthFilter) {
        List<Complaint> all = complaintRepository.findAllByOrderByCreatedAtDesc();

        List<Complaint> filtered = (monthFilter == null || monthFilter.isBlank() || "All".equalsIgnoreCase(monthFilter))
                ? all
                : all.stream()
                .filter(c -> c.getCreatedAt() != null && MONTH_FMT.format(c.getCreatedAt()).equalsIgnoreCase(monthFilter.trim()))
                .toList();

        long total = filtered.size();
        long pending = filtered.stream().filter(c -> "PENDING".equals(c.getStatus()) || "VERIFIED".equals(c.getStatus())).count();
        long inProgress = filtered.stream().filter(c ->
                "ASSIGNED".equals(c.getStatus())
                        || "IN_PROGRESS".equals(c.getStatus())
                        || "COMPLETION_SUBMITTED".equals(c.getStatus())
                        || "REOPENED".equals(c.getStatus())
        ).count();
        long awaitingCitizen = filtered.stream().filter(c -> "WAITING_FOR_CITIZEN".equals(c.getStatus())).count();
        long resolved = filtered.stream().filter(c -> isResolvedStatus(c.getStatus())).count();
        long rejected = filtered.stream().filter(c -> "REJECTED".equals(c.getStatus())).count();

        int resolutionRate = total == 0 ? 0 : (int) Math.round((resolved * 100.0) / total);

        double avgResolutionHours = filtered.stream()
                .filter(c -> c.getCompletionApprovedAt() != null && c.getCreatedAt() != null)
                .mapToDouble(c -> Math.max(1, Duration.between(c.getCreatedAt(), c.getCompletionApprovedAt()).toHours()))
                .average()
                .orElse(0.0);

        long activeOfficers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.FIELD_OFFICER && Boolean.TRUE.equals(u.getActive()))
                .count();

        List<StatusBreakdown> statusDistribution = List.of(
                new StatusBreakdown("Pending / Verified", "PENDING", pending),
                new StatusBreakdown("In Progress", "IN_PROGRESS", inProgress),
                new StatusBreakdown("Resolved", "RESOLVED", resolved),
                new StatusBreakdown("Rejected", "REJECTED", rejected)
        );

        List<MonthlyTrend> monthlyTrends = buildMonthlyTrends(all);
        List<GroupPerformance> departmentPerf = aggregateBy(filtered, c ->
                c.getDepartment() != null && !c.getDepartment().isBlank()
                        ? c.getDepartment()
                        : AiTriageSupport.mapDepartment(c.getCategory())
        );
        List<GroupPerformance> wardAnalysis = aggregateBy(filtered, c ->
                c.getWard() != null && !c.getWard().isBlank()
                        ? c.getWard()
                        : extractWardFromLocation(c.getLocation())
        );

        List<PriorityBreakdown> priorityBreakdown = List.of(
                new PriorityBreakdown("HIGH", filtered.stream().filter(c -> "HIGH".equalsIgnoreCase(c.getPriority())).count()),
                new PriorityBreakdown("MEDIUM", filtered.stream().filter(c -> c.getPriority() == null || "MEDIUM".equalsIgnoreCase(c.getPriority())).count()),
                new PriorityBreakdown("LOW", filtered.stream().filter(c -> "LOW".equalsIgnoreCase(c.getPriority())).count())
        );

        return new AnalyticsSummary(
                total,
                pending,
                inProgress,
                awaitingCitizen,
                resolved,
                rejected,
                resolutionRate,
                Math.round(avgResolutionHours * 10.0) / 10.0,
                activeOfficers,
                statusDistribution,
                monthlyTrends,
                departmentPerf,
                wardAnalysis,
                priorityBreakdown
        );
    }

    private List<MonthlyTrend> buildMonthlyTrends(List<Complaint> complaints) {
        Map<YearMonth, List<Complaint>> byMonth = complaints.stream()
                .filter(c -> c.getCreatedAt() != null)
                .collect(Collectors.groupingBy(c -> YearMonth.from(c.getCreatedAt())));

        List<YearMonth> sortedMonths = new ArrayList<>(byMonth.keySet());
        Collections.sort(sortedMonths);

        if (sortedMonths.isEmpty()) {
            YearMonth now = YearMonth.now();
            return List.of(new MonthlyTrend(MONTH_FMT.format(now), 0, 0, 0));
        }

        return sortedMonths.stream()
                .map(ym -> {
                    List<Complaint> items = byMonth.get(ym);
                    long res = items.stream().filter(c -> isResolvedStatus(c.getStatus())).count();
                    long pend = items.stream().filter(c -> "PENDING".equals(c.getStatus()) || "VERIFIED".equals(c.getStatus())).count();
                    return new MonthlyTrend(MONTH_FMT.format(ym), items.size(), res, pend);
                })
                .toList();
    }

    private List<GroupPerformance> aggregateBy(
            List<Complaint> complaints,
            java.util.function.Function<Complaint, String> keyExtractor
    ) {
        Map<String, List<Complaint>> grouped = complaints.stream()
                .collect(Collectors.groupingBy(keyExtractor));

        return grouped.entrySet().stream()
                .map(entry -> {
                    List<Complaint> items = entry.getValue();
                    long total = items.size();
                    long pend = items.stream().filter(c -> "PENDING".equals(c.getStatus()) || "VERIFIED".equals(c.getStatus())).count();
                    long inProg = items.stream().filter(c ->
                            "ASSIGNED".equals(c.getStatus())
                                    || "IN_PROGRESS".equals(c.getStatus())
                                    || "COMPLETION_SUBMITTED".equals(c.getStatus())
                                    || "REOPENED".equals(c.getStatus())
                    ).count();
                    long res = items.stream().filter(c -> isResolvedStatus(c.getStatus())).count();
                    int rate = total == 0 ? 0 : (int) Math.round((res * 100.0) / total);
                    return new GroupPerformance(entry.getKey(), total, pend, inProg, res, rate);
                })
                .sorted(Comparator.comparingLong(GroupPerformance::total).reversed())
                .toList();
    }

    private boolean isResolvedStatus(String status) {
        return "CLOSED".equals(status) || "WAITING_FOR_CITIZEN".equals(status) || "RESOLVED".equals(status);
    }

    private String extractWardFromLocation(String location) {
        if (location == null || location.isBlank()) {
            return "Unassigned Ward";
        }
        String[] parts = location.split(",");
        for (String part : parts) {
            if (part.toLowerCase(Locale.ROOT).contains("ward")) {
                return part.trim();
            }
        }
        return parts.length > 1 ? parts[parts.length - 1].trim() : location.trim();
    }
}
