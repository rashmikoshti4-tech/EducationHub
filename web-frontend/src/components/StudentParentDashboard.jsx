
import React from "react";
import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Wallet,
  Bell,
  GraduationCap,
  UserRound,
  TrendingUp,
  Clock,
  FileText,
  CheckCircle2,
  Users,
  CalendarDays,
  ArrowUpRight
} from "lucide-react";

import { mockStudentAttendanceSummary } from "../mock/campusMockData";
import "./StudentParentDashboard.css";

const latestMarks = [
  { id: 1, subject: "Data Structures", exam: "Mid Term", marks: "24 / 30" },
  { id: 2, subject: "Database Systems", exam: "Mid Term", marks: "26 / 30" }
];

const recentNotices = [
  { id: 1, title: "Internal Practical Schedule", date: "10 Dec 2026" },
  { id: 2, title: "Winter Vacation Notice", date: "08 Dec 2026" }
];

const feeSummary = {
  totalFee: "₹28,000",
  paidFee: "₹20,000",
  pendingFee: "₹8,000",
  status: "Partially Paid"
};

const assignments = [
  { id: 1, title: "Data Structures Assignment", subject: "Computer Science", due: "18 Dec 2026", status: "Pending" },
  { id: 2, title: "Database Practical File", subject: "Database Systems", due: "20 Dec 2026", status: "Submitted" }
];

export default function StudentParentDashboard({ roleLabel = "Student" }) {
  const isParent = roleLabel.toLowerCase() === "parent";

  const avgAttendance = mockStudentAttendanceSummary.length
    ? (
        mockStudentAttendanceSummary.reduce(
          (sum, item) => sum + item.percentage,
          0
        ) / mockStudentAttendanceSummary.length
      ).toFixed(1)
    : "0.0";

  return (
    <div className="sp-dashboard">
      <div className="sp-topbar">
        <div>
          <span className="sp-eyebrow">
            EDUCATION HUB / {isParent ? "PARENT PORTAL" : "STUDENT PORTAL"}
          </span>
          <h1>
            {isParent ? "Parent Dashboard" : "Student Dashboard"}
          </h1>
          <p>
            {isParent
              ? "Stay connected with your child's academic journey."
              : "Track your academics, attendance and campus updates."}
          </p>
        </div>

        <div className="sp-profile">
          <div className="sp-avatar">
            {isParent ? <Users size={22} /> : <GraduationCap size={22} />}
          </div>
          <div>
            <strong>{isParent ? "Parent Account" : "Student Account"}</strong>
            <span>{isParent ? "Parent Portal" : "Academic Portal"}</span>
          </div>
        </div>
      </div>

      {isParent ? (
        <>
          <section className="sp-child-banner">
            <div className="sp-child-avatar">
              <UserRound size={30} />
            </div>
            <div className="sp-child-info">
              <span>MONITORING STUDENT</span>
              <h2>Rahul Sharma</h2>
              <p>Computer Science · Semester 3 · Demo student record</p>
            </div>
            <div className="sp-child-tag">
              <CheckCircle2 size={16} /> Linked Student
            </div>
          </section>

          <section className="sp-stat-grid">
            <StatCard
              icon={<CalendarCheck />}
              label="Child's Attendance"
              value={`${avgAttendance}%`}
              note="Overall attendance"
            />
            <StatCard
              icon={<BookOpen />}
              label="Latest Result"
              value={latestMarks[0].marks}
              note={latestMarks[0].subject}
            />
            <StatCard
              icon={<Bell />}
              label="Recent Notices"
              value={recentNotices.length}
              note="Campus announcements"
            />
            <StatCard
              icon={<Wallet />}
              label="Pending Fees"
              value={feeSummary.pendingFee}
              note={feeSummary.status}
            />
          </section>

          <div className="sp-content-grid">
            <section className="sp-panel">
              <PanelHeading
                icon={<TrendingUp />}
                title="Academic Performance"
                subtitle="Latest examination results"
              />
              <div className="sp-mark-list">
                {latestMarks.map((item) => (
                  <div className="sp-mark-row" key={item.id}>
                    <div className="sp-list-icon"><BookOpen size={18} /></div>
                    <div className="sp-list-main">
                      <strong>{item.subject}</strong>
                      <span>{item.exam}</span>
                    </div>
                    <strong className="sp-mark-value">{item.marks}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="sp-panel">
              <PanelHeading
                icon={<Wallet />}
                title="Fee Overview"
                subtitle="Student fee payment summary"
              />
              <div className="sp-fee-status">
                <span>Payment status</span>
                <strong>{feeSummary.status}</strong>
              </div>
              <div className="sp-fee-bar">
                <div style={{ width: "71.4%" }} />
              </div>
              <div className="sp-fee-details">
                <div><span>Total fee</span><strong>{feeSummary.totalFee}</strong></div>
                <div><span>Paid amount</span><strong>{feeSummary.paidFee}</strong></div>
                <div><span>Pending amount</span><strong className="sp-gold-text">{feeSummary.pendingFee}</strong></div>
              </div>
            </section>

            <section className="sp-panel">
              <PanelHeading
                icon={<Bell />}
                title="Campus Notices"
                subtitle="Latest announcements"
              />
              <NoticeList />
            </section>

            <section className="sp-panel">
              <PanelHeading
                icon={<CalendarDays />}
                title="Leave & Updates"
                subtitle="Student activity updates"
              />
              <div className="sp-update-item">
                <div className="sp-update-icon"><Clock size={18} /></div>
                <div>
                  <strong>Leave information</strong>
                  <span>Check the leave section for submitted requests and their status.</span>
                </div>
              </div>
              <div className="sp-update-item">
                <div className="sp-update-icon"><ClipboardList size={18} /></div>
                <div>
                  <strong>Academic updates</strong>
                  <span>Review the latest marks and notices for your child.</span>
                </div>
              </div>
            </section>
          </div>
        </>
      ) : (
        <>
          <section className="sp-welcome-banner">
            <div>
              <span>YOUR LEARNING SPACE</span>
              <h2>Welcome back, Student!</h2>
              <p>Keep learning, stay consistent and achieve your academic goals.</p>
            </div>
            <div className="sp-welcome-icon">
              <GraduationCap size={58} />
            </div>
          </section>

          <section className="sp-stat-grid">
            <StatCard
              icon={<CalendarCheck />}
              label="Overall Attendance"
              value={`${avgAttendance}%`}
              note="Your attendance record"
            />
            <StatCard
              icon={<BookOpen />}
              label="Latest Marks"
              value={latestMarks[0].marks}
              note={latestMarks[0].subject}
            />
            <StatCard
              icon={<ClipboardList />}
              label="Assignments"
              value={assignments.length}
              note="Current assignment records"
            />
            <StatCard
              icon={<Bell />}
              label="New Notices"
              value={recentNotices.length}
              note="Campus announcements"
            />
          </section>

          <div className="sp-content-grid">
            <section className="sp-panel">
              <PanelHeading
                icon={<TrendingUp />}
                title="Latest Examination Results"
                subtitle="Your recent academic performance"
              />
              <div className="sp-mark-list">
                {latestMarks.map((item) => (
                  <div className="sp-mark-row" key={item.id}>
                    <div className="sp-list-icon"><BookOpen size={18} /></div>
                    <div className="sp-list-main">
                      <strong>{item.subject}</strong>
                      <span>{item.exam}</span>
                    </div>
                    <strong className="sp-mark-value">{item.marks}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="sp-panel">
              <PanelHeading
                icon={<ClipboardList />}
                title="My Assignments"
                subtitle="Keep track of your coursework"
              />
              {assignments.map((item) => (
                <div className="sp-assignment-row" key={item.id}>
                  <div className="sp-list-icon"><FileText size={18} /></div>
                  <div className="sp-list-main">
                    <strong>{item.title}</strong>
                    <span>{item.subject} · Due {item.due}</span>
                  </div>
                  <span className={`sp-status ${item.status === "Submitted" ? "is-done" : "is-pending"}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </section>

            <section className="sp-panel">
              <PanelHeading
                icon={<Bell />}
                title="Campus Notices"
                subtitle="Stay updated with announcements"
              />
              <NoticeList />
            </section>

            <section className="sp-panel">
              <PanelHeading
                icon={<Wallet />}
                title="My Fee Summary"
                subtitle="Your current fee payment status"
              />
              <div className="sp-fee-status">
                <span>Payment status</span>
                <strong>{feeSummary.status}</strong>
              </div>
              <div className="sp-fee-bar">
                <div style={{ width: "71.4%" }} />
              </div>
              <div className="sp-fee-details">
                <div><span>Total fee</span><strong>{feeSummary.totalFee}</strong></div>
                <div><span>Paid amount</span><strong>{feeSummary.paidFee}</strong></div>
                <div><span>Pending amount</span><strong className="sp-gold-text">{feeSummary.pendingFee}</strong></div>
              </div>
            </section>
          </div>
        </>
      )}

      <footer className="sp-footer">
        <span>Education Hub</span>
        <span>{isParent ? "Parent Portal" : "Student Portal"} · Academic Dashboard</span>
      </footer>
    </div>
  );
}

function StatCard({ icon, label, value, note }) {
  return (
    <div className="sp-stat-card">
      <div className="sp-stat-top">
        <span>{label}</span>
        <div className="sp-stat-icon">{icon}</div>
      </div>
      <strong className="sp-stat-value">{value}</strong>
      <span className="sp-stat-note">{note}</span>
    </div>
  );
}

function PanelHeading({ icon, title, subtitle }) {
  return (
    <div className="sp-panel-heading">
      <div className="sp-panel-heading-icon">{icon}</div>
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      <ArrowUpRight className="sp-panel-arrow" size={18} />
    </div>
  );
}

function NoticeList() {
  return (
    <div className="sp-notice-list">
      {recentNotices.map((notice) => (
        <div className="sp-notice-row" key={notice.id}>
          <div className="sp-notice-date"><CalendarDays size={17} /></div>
          <div>
            <strong>{notice.title}</strong>
            <span>{notice.date}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
