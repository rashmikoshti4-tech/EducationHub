
import React from "react";
import { School, GraduationCap, ArrowRight } from "lucide-react";
import "../styles/PortalSelection.css";

export default function PortalSelection({ onSelect }) {
  return (
    <div className="portal-selection-page">
      <header className="portal-header">
        <div className="portal-brand">
          <div className="portal-brand-icon">
            <GraduationCap size={30} />
          </div>
          <div>
            <strong>Education Hub</strong>
            <span>SMART EDUCATION MANAGEMENT</span>
          </div>
        </div>
      </header>

      <main className="portal-main">
        <span className="portal-eyebrow">WELCOME TO EDUCATION HUB</span>
        <h1>Choose Your Portal</h1>
        <p className="portal-subtitle">
          Select the platform you want to access.
        </p>

        <div className="portal-cards">
          <button
            className="portal-card"
            onClick={() => onSelect("SCHOOL")}
            type="button"
          >
            <div className="portal-card-icon school-icon">
              <School size={48} />
            </div>
            <h2>School</h2>
            <p>
              School management, student learning, attendance and
              academic activities.
            </p>
            <span className="portal-card-action">
              Enter School Portal <ArrowRight size={18} />
            </span>
          </button>

          <button
            className="portal-card"
            onClick={() => onSelect("COLLEGE")}
            type="button"
          >
            <div className="portal-card-icon college-icon">
              <GraduationCap size={48} />
            </div>
            <h2>College</h2>
            <p>
              College management, faculty, student records and
              campus activities.
            </p>
            <span className="portal-card-action">
              Enter College Portal <ArrowRight size={18} />
            </span>
          </button>
        </div>

        <div className="portal-footer">
          Education Hub © 2026. All rights reserved.
        </div>
      </main>
    </div>
  );
}
