export const complaints = [
  {
    id: "SC-1001",
    title: "Large pothole near main market",
    category: "Road & Potholes",
    city: "Pune",
    ward: "Ward 5",
    address: "Main Market Road, Pune",
    date: "2026-10-20",
    status: "In Progress",
    priority: "High",
    description: "A large pothole is causing difficulty for vehicles and pedestrians.",
    department: "Road Maintenance",
    officer: "Assigned Field Officer",
    timeline: [
      { status: "Submitted", date: "20 Oct 2026", description: "Complaint submitted by citizen." },
      { status: "Verified", date: "21 Oct 2026", description: "Municipal admin verified the complaint." },
      { status: "In Progress", date: "22 Oct 2026", description: "Repair work has started." }
    ]
  },
  {
    id: "SC-1002",
    title: "Streetlight not working",
    category: "Streetlight",
    city: "Pune",
    ward: "Ward 3",
    address: "Park Street, Pune",
    date: "2026-10-19",
    status: "Pending",
    priority: "Medium",
    description: "Streetlight has not been working for several days.",
    department: "Electrical Department",
    officer: "Not Assigned",
    timeline: [
      { status: "Submitted", date: "19 Oct 2026", description: "Complaint received." }
    ]
  },
  {
    id: "SC-1003",
    title: "Garbage collection delay",
    category: "Garbage & Waste",
    city: "Pune",
    ward: "Ward 7",
    address: "Station Road, Pune",
    date: "2026-10-18",
    status: "Resolved",
    priority: "Low",
    description: "Garbage was not collected regularly in the residential area.",
    department: "Sanitation Department",
    officer: "Assigned Field Officer",
    timeline: [
      { status: "Submitted", date: "18 Oct 2026", description: "Complaint submitted." },
      { status: "Verified", date: "19 Oct 2026", description: "Complaint verified." },
      { status: "In Progress", date: "20 Oct 2026", description: "Cleaning team assigned." },
      { status: "Resolved", date: "21 Oct 2026", description: "Garbage collection completed." }
    ]
  }
];