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