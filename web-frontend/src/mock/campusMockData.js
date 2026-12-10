export const mockLecturesToday = [
  { id: 1, time: "09:00 AM", subject: "Data Structures", classGroup: "BCA Sem 3 - A", attendanceDone: true },
  { id: 2, time: "11:00 AM", subject: "Database Systems", classGroup: "BCA Sem 3 - A", attendanceDone: false },
  { id: 3, time: "02:00 PM", subject: "Web Technologies", classGroup: "BCA Sem 3 - B", attendanceDone: false }
];

export const mockPendingLeaves = [
  { id: 101, name: "Aarav Patel", role: "Student", dates: "12 Dec - 13 Dec", reason: "Family function" },
  { id: 102, name: "Neha Shah", role: "Student", dates: "14 Dec", reason: "Medical checkup" }
];

export const mockStudentsForAttendance = [
  { rollNo: "01", name: "Aarav Patel", status: "Present" },
  { rollNo: "02", name: "Diya Mehta", status: "Present" },
  { rollNo: "03", name: "Karan Desai", status: "Absent" },
  { rollNo: "04", name: "Neha Shah", status: "Leave" }
];

export const mockStudentAttendanceSummary = [
  { subject: "Data Structures", attended: 26, total: 30, percentage: 86.7 },
  { subject: "Database Systems", attended: 22, total: 28, percentage: 78.6 },
  { subject: "Web Technologies", attended: 25, total: 25, percentage: 100.0 }
];

export const mockExamsList = [
  { id: 1, name: "Mid Term Examination - Sem 3" },
  { id: 2, name: "Internal Practical Assessment" }
];

export const mockStudentsForMarks = [
  { rollNo: "01", name: "Aarav Patel", totalMarks: 30, obtainedMarks: 26 },
  { rollNo: "02", name: "Diya Mehta", totalMarks: 30, obtainedMarks: 28 },
  { rollNo: "03", name: "Karan Desai", totalMarks: 30, obtainedMarks: 21 },
  { rollNo: "04", name: "Neha Shah", totalMarks: 30, obtainedMarks: 25 }
];

export const mockPrivateResultCard = {
  studentName: "Aarav Patel",
  rollNo: "01",
  classGroup: "BCA Sem 3 - A",
  examName: "Mid Term Examination - Sem 3",
  isPublished: true,
  subjects: [
    { subject: "Data Structures", obtained: 26, total: 30 },
    { subject: "Database Systems", obtained: 25, total: 30 },
    { subject: "Web Technologies", obtained: 28, total: 30 }
  ]
};

export const mockNoticesList = [
  {
    id: 1,
    title: "Mid Term Marks Entry & Verification",
    targetRole: "Faculty",
    date: "2026-12-10",
    message: "Please complete internal marks entry before Friday evening."
  },
  {
    id: 2,
    title: "Library Book Return Reminder",
    targetRole: "Student",
    date: "2026-12-09",
    message: "Students holding overdue books are requested to return them by Monday."
  },
  {
    id: 3,
    title: "Parent-Teacher Interaction Meeting",
    targetRole: "Parent",
    date: "2026-12-08",
    message: "Monthly academic progress and attendance review meeting on Saturday."
  }
];

export const mockLeaveRequests = [
  {
    id: 201,
    applicant: "Aarav Patel",
    role: "Student",
    fromDate: "2026-12-12",
    toDate: "2026-12-13",
    reason: "Family function",
    status: "Pending"
  },
  {
    id: 202,
    applicant: "Prof. K. Mehta",
    role: "Faculty",
    fromDate: "2026-12-15",
    toDate: "2026-12-15",
    reason: "Academic conference",
    status: "Approved"
  }
];

export const mockFeeLedger = {
  studentName: "Aarav Patel",
  rollNo: "01",
  totalFee: 28000,
  paidAmount: 20000,
  receiptNo: "RCPT-2026-104",
  lastPaymentDate: "2026-11-18",
  paymentMode: "UPI"
};

export const mockHelpdeskTickets = [
  {
    id: 301,
    category: "Helpdesk",
    subject: "LMS login credential reset",
    status: "Open",
    updatedAt: "2026-12-10"
  },
  {
    id: 302,
    category: "Hostel",
    subject: "Room study lamp replacement",
    status: "Resolved",
    updatedAt: "2026-12-09"
  }
];

export const mockAuditLogs = [
  {
    id: 401,
    actor: "Admin",
    action: "Published Mid Term Examination - Sem 3 results",
    timestamp: "2026-12-10 11:30 AM"
  },
  {
    id: 402,
    actor: "Faculty",
    action: "Marked attendance for Database Systems (BCA Sem 3 - A)",
    timestamp: "2026-12-10 09:45 AM"
  }
];