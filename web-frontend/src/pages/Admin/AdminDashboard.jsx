
import {
  ShieldCheck, Users, GraduationCap, BookOpen,
  Server, Database, Bell, Search, Sun, Moon,
  Building2, Settings, Wallet, Activity, UserCog,
  Plus, Download, ChevronDown, TrendingUp, Clock,
  FileText, Shield, CheckCircle2
} from "lucide-react";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer
} from "recharts";

import "../../styles/AdminDashboard.css";
import UserApproval from "../../components/UserApproval";
import ParentStudentLink from "../../components/ParentStudentLink";
const performance = [
  { name: "Jan", amount: 65 },
  { name: "Feb", amount: 80 },
  { name: "Mar", amount: 55 },
  { name: "Apr", amount: 90 },
  { name: "May", amount: 72 },
  { name: "Jun", amount: 96 }
];

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <div className="admin-stat">
      <div className="admin-stat-icon"><Icon size={20} /></div>
      <div>
        <p>{label}</p>
        <h2>{value}</h2>
        <small>{detail}</small>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <div className="admin-page">

      <header className="admin-header">
        <div className="admin-brand">
          <div className="admin-logo"><GraduationCap size={27}/></div>
          <div>
            <strong>Education Hub</strong>
            <small>ADMIN PORTAL</small>
          </div>
        </div>

        <div className="admin-header-right">
          <div className="admin-search">
            <Search size={16}/>
            <input placeholder="Search..." />
          </div>
          <Bell size={19}/>
          <div className="admin-profile">
            <div className="profile-avatar">SA</div>
            <div>
              <strong>Super Admin</strong>
              <small>Central Administration</small>
            </div>
            <ChevronDown size={15}/>
          </div>
        </div>
      </header>

      <nav className="admin-nav">
        <a className="active"><ShieldCheck size={15}/> Admin Control Hub</a>
        <a><UserCog size={15}/> User & Role Management</a>
        <a><GraduationCap size={15}/> Academics & Branches</a>
        <a><Wallet size={15}/> Fees & Finance</a>
        <a><Settings size={15}/> System Settings</a>
        <a><Server size={15}/> Server & DB Status</a>

        <div className="admin-theme">
          <Sun size={14}/> Light <Moon size={14}/> Dark
        </div>
      </nav>

      <main className="admin-content">

        <section className="admin-hero">
          <div className="admin-hero-content">
            <span>EDUCATION HUB MANAGEMENT SYSTEM</span>
            <h1>Central Administration Hub</h1>
            <p>Institution Control Panel | All Branches & Departments</p>

            <div className="admin-hero-stats">
              <div><Users/><strong>2,450</strong><small>Total Students</small></div>
              <div><GraduationCap/><strong>142</strong><small>Faculty & Staff</small></div>
              <div><BookOpen/><strong>48</strong><small>Active Courses</small></div>
              <div><ShieldCheck/><strong>100%</strong><small>System Protected</small></div>
            </div>
          </div>

          <div className="admin-hero-art">
            <Building2 size={105}/>
            <GraduationCap size={48}/>
            <Database size={42}/>
          </div>
        </section>

        <div className="admin-section-title">
          <div>
            <h2>Administrative Operations</h2>
            <p>Manage your institution from one central place.</p>
          </div>
          <button className="admin-add"><Plus size={16}/> Add New</button>
        </div>

        <section className="admin-grid">

          <div className="admin-panel">
            <h3><UserCog/> User Management & RBAC</h3>
            <p className="panel-subtitle">Role-Based Access Control</p>

            {[
              ["Admin", "Full Access", "admin"],
              ["Faculty", "Academic Access", "faculty"],
              ["Student", "Learning Access", "student"],
              ["Parent", "View Access", "parent"]
            ].map(([role, access, type]) => (
              <div className="role-row" key={role}>
                <div className={`role-avatar ${type}`}>
                  <Users size={17}/>
                </div>
                <strong>{role}</strong>
                <span>{access}</span>
                <CheckCircle2 size={16} className="role-check"/>
              </div>
            ))}

            <div className="panel-actions">
              <button><Plus size={14}/> Add New User</button>
              <button><UserCog size={14}/> Manage Roles</button>
            </div>
          </div>

          <div className="admin-panel">
            <h3><Building2/> Course & Branch Allocation</h3>
            <p className="panel-subtitle">Institution departments</p>

            <div className="branch-root">Departments</div>
            <div className="branch-lines"></div>

            <div className="branch-list">
              <span>Engineering</span>
              <span>Applied Sciences</span>
              <span>Arts & Commerce</span>
            </div>

            <div className="branch-children">
              <span>CSE</span>
              <span>IT</span>
              <span>BCA</span>
            </div>

            <button className="panel-full-btn"><Plus size={14}/> Allocate New Course / Branch</button>
          </div>

          <div className="admin-panel server-panel">
            <h3><Database/> Server & Database Architecture</h3>
            <div className="server-status">
              <Database size={48}/>
              <div>
                <strong>MySQL Hub</strong>
                <span className="online-dot">● Connected & Running</span>
                <small>Server Performance: Normal</small>
              </div>
            </div>
            <div className="server-info">
              <span><CheckCircle2/> Database Backup</span>
              <strong>Last backup: Today, 3:00 AM</strong>
              <span><Activity/> System Health</span>
              <strong>All services operational</strong>
            </div>
          </div>

          <div className="admin-panel finance-panel">
            <h3><Wallet/> Financial & Fee Collection Analytics</h3>
            <p className="panel-subtitle">Summary of chart term fees collected across portals</p>

            <div className="finance-chart">
              <ResponsiveContainer width="100%" height={155}>
                <BarChart data={performance}>
                  <XAxis dataKey="name" tick={{fontSize: 10}}/>
                  <YAxis hide/>
                  <Tooltip/>
                  <Bar dataKey="amount" fill="#183b68" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <button className="panel-full-btn"><Download size={14}/> Generate Audit Report</button>
          </div>

          <div className="admin-panel logs-panel">
            <h3><Activity/> System Logs & Active Users</h3>

            <div className="log-item">
              <CheckCircle2/>
              <div><strong>Active Logins</strong><small>42 users currently online</small></div>
            </div>
            <div className="log-item">
              <Users/>
              <div><strong>Recent Registrations</strong><small>18 registrations this week</small></div>
            </div>
            <div className="log-item">
              <Shield/>
              <div><strong>System Health Status</strong><small>All services operational</small></div>
            </div>
            <div className="log-item">
              <Clock/>
              <div><strong>Last System Update</strong><small>Today, 10:30 AM</small></div>
            </div>
          </div>

        </section>

        <section className="user-approval-section">
  <UserApproval />
</section>
<section className="parent-student-section">
  <ParentStudentLink />
</section>

        <section className="admin-bottom">
          <span><Database size={15}/> Backup Database</span>
          <span><Bell size={15}/> Broadcast Campus Notice</span>
          <span><Clock size={15}/> Configure Academic Calendar</span>
          <span><FileText size={15}/> View Audit Logs</span>
        </section>

        <footer className="admin-footer">
          Education Hub © 2026 | Central Administration Portal
        </footer>

      </main>
    </div>
  );
}
