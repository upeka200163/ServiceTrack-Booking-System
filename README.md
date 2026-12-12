# 🐼 ServiceTrack — Freelance & Client Service Booking Portal

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-F4C430?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-27f383?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Database-MongoDB-0b4dbb?style=for-the-badge" />
  <img src="https://img.shields.io/badge/CI%2FCD-GitHub%20Actions%20%7C%20Docker-2d2d3a?style=for-the-badge" />
</p>

A full-stack **Freelance & Client Service Booking & Portal System** built around an interactive CSS-drawn **Panda Authentication UI**, featuring JWT authentication, double-booking prevention, live appointment status tracking, an admin control panel, automated CI/CD pipelines, and Docker containerization.

---

## ✨ Key Features

- **🐼 Interactive Panda Auth UI (`signup.html` & `login.html`):** Pure CSS Panda that covers its eyes when users type passwords, integrated with client-side validation and REST API authentication.
- **📅 Service Booking Dashboard (`dashboard.html`):** Clients can browse available services, select dates/time slots with automatic double-booking prevention, and submit booking notes.
- **📊 Live Appointment Status Tracker:** Real-time status badges (`Pending`, `Confirmed`, `Completed`, `Cancelled`) with instant cancellation support for pending bookings.
- **🛡️ Admin Control Panel (`admin.html`):** Role-based admin portal to view all client bookings and update appointment statuses.
- **⚙️ Automated CI/CD & Docker:** GitHub Actions pipeline running `htmlhint`, `stylelint`, and `Jest + Supertest` unit tests with in-memory MongoDB, plus multi-container `docker-compose` deployment.

---

## 🚀 Quick Start

### Option 1: Run with Docker Compose (Recommended)
```bash
docker-compose up --build