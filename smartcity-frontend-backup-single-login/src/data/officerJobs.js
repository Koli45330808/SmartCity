
export const OFFICER_JOBS_KEY = "smartcity_demo_officer_jobs";

export const initialOfficerJobs = [
    {
        id: "SC-1001",
        title: "Large pothole near main market",
        category: "Road Maintenance",
        location: "Ward 5, Pune",
        priority: "High",
        status: "In Progress",
        assignedDate: "2026-10-20",
        description: "Large pothole creating traffic problems.",
        officer: "Rahul Patil",
        inspectionNotes: "Road surface inspection started.",
        completionNotes: "",
        proofName: "",
        updatedAt: "2026-10-20",
    },
    {
        id: "SC-1005",
        title: "Damaged streetlight near bus stop",
        category: "Electrical",
        location: "Ward 3, Pune",
        priority: "Medium",
        status: "Assigned",
        assignedDate: "2026-10-21",
        description: "Streetlight near the bus stop is not working.",
        officer: "Demo Field Officer",
        inspectionNotes: "",
        completionNotes: "",
        proofName: "",
        updatedAt: "",
    },
    {
        id: "SC-1006",
        title: "Water leakage on main road",
        category: "Water Supply",
        location: "Ward 5, Pune",
        priority: "High",
        status: "Assigned",
        assignedDate: "2026-10-22",
        description: "Water leaking continuously from the main pipeline.",
        officer: "Demo Field Officer",
        inspectionNotes: "",
        completionNotes: "",
        proofName: "",
        updatedAt: "",
    },
    {
        id: "SC-1007",
        title: "Garbage collection issue",
        category: "Sanitation",
        location: "Ward 7, Pune",
        priority: "Low",
        status: "Resolved",
        assignedDate: "2026-10-18",
        description: "Garbage collection was delayed.",
        officer: "Demo Field Officer",
        inspectionNotes: "Area inspected.",
        completionNotes: "Garbage removed successfully.",
        proofName: "completion-photo.jpg",
        updatedAt: "2026-10-19",
    },
];

export function getOfficerJobs() {
    try {
        const saved = localStorage.getItem(OFFICER_JOBS_KEY);

        if (!saved) return initialOfficerJobs;

        const parsed = JSON.parse(saved);

        return Array.isArray(parsed)
            ? parsed
            : initialOfficerJobs;
    } catch {
        return initialOfficerJobs;
    }
}

export function saveOfficerJobs(jobs) {
    localStorage.setItem(
        OFFICER_JOBS_KEY,
        JSON.stringify(jobs)
    );
}

export function getOfficerJobById(id) {
    return getOfficerJobs().find((job) => job.id === id);
}

export function updateOfficerJob(id, updates) {
    const jobs = getOfficerJobs();

    const updated = jobs.map((job) =>
        job.id === id
            ? {
                ...job,
                ...updates,
                updatedAt: new Date().toISOString(),
            }
            : job
    );

    saveOfficerJobs(updated);

    return updated.find((job) => job.id === id);
}
