<div align="center">

# 🚀 SearchAR

**A community-driven web platform for missing-person reporting, crime reporting, and public safety.**

Bringing together citizens, volunteers, law enforcement, and AI-assisted tools.

![PHP](https://img.shields.io/badge/PHP-8%2B-777BB4?logo=php&logoColor=white)
![Python](https://img.shields.io/badge/Python-3-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-AI%20Microservice-000000?logo=flask)
![OpenCV](https://img.shields.io/badge/OpenCV-Fire%20Detection-5C3EE8?logo=opencv&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)
![Figma](https://img.shields.io/badge/Figma-UI%2FUX-F24E1E?logo=figma&logoColor=white)

</div>

---

## 📖 About

SearchAR helps communities act faster when someone goes missing or a safety incident occurs. Citizens can report cases and share clues, volunteers can verify them on the ground, police can review evidence and update cases, and an AI engine helps flag potential facial matches and fire hazards from uploaded images and connected camera feeds.

> Built as a team project to support community safety. 💛

---

## 🎨 Design Prototypes

| Design | Figma Prototype |
|---|---|
| 📱 Mobile Application | [Open Mobile App Prototype](YOUR_LINK_HERE) |
| 💻 Website | [Open Website Prototype](YOUR_LINK_HERE) |

The Figma links showcase the design work. This repository contains the team's web platform implementation.

---

## 🌟 Key Features

### 🧠 AI-Assisted Facial Matching
- Upload a missing person's photo to search for potential matches using the Python AI engine and **DeepFace**.
- Process uploaded images and connected CCTV/webcam feeds to identify potential matches.
- Flagged matches appear in the Admin dashboard for review and verification.

### 🔥 Fire and Incident Detection
- Analyzes connected camera frames using **OpenCV** and contour-based detection to identify potential fire hazards.
- Shows incident alerts with snapshots, location information, and detection details.

### 👥 Multi-Tier User Roles

| Role | What they can do |
|---|---|
| **General Public** | Submit missing-person reports and crime clues, view available public camera feeds, and donate to causes. |
| **Volunteers** | Verify clues, perform ground checks, earn achievement badges, and progress through volunteer ranks. |
| **Police / Law Enforcement** | Review verified evidence, manage emergency broadcast requests, and update case status. |
| **Admin** | Manage platform users, withdrawal requests, reports, and AI monitoring. |

### 📹 Community Camera Broadcasting
- Users can contribute CCTV or webcam feeds to the platform.
- The Python AI engine processes connected feeds for potential missing-person matches or hazards.

### 💬 Interactive Support Chatbot
- Homepage chatbot for help with navigation, donations, and reporting.
- Admin Reply integration lets admins respond to user queries from the dashboard.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| **Frontend** | HTML5, CSS, JavaScript (ES6+) |
| **Backend** | PHP 8+ |
| **AI Microservice** | Python 3, Flask, OpenCV, DeepFace |
| **Database** | MySQL |
| **UI/UX Design** | Figma |
| **Local Development** | XAMPP on Windows/Linux |

---

## 🚀 Getting Started

### Prerequisites

1. Install **XAMPP** (Apache, PHP, MySQL).
2. Install **Python 3** and make sure it is available from your terminal.
3. Install the Python packages used by the AI engine:

```bash
pip install flask flask-cors opencv-python requests deepface tf-keras
```

### 1. Clone the Repository

Run this from your XAMPP `htdocs` directory so the application paths match the examples below (for example `C:\xampp\htdocs\Searchar`):

```bash
git clone https://github.com/md-najmul-hossain-nur/Searchar.git Searchar
```

### 2. Set Up the Database

1. Start **Apache** and **MySQL** from the XAMPP Control Panel.
2. Open **phpMyAdmin**.
3. Create a database named `searchar`.
4. Import the repository's `db_schema_dump.sql` file to create the tables.

### 3. Open the Platform

With Apache and MySQL running, open the local homepage in your browser (under your `htdocs/Searchar` path).

### 4. Start the AI Engine

- From the Admin dashboard, click **Start Python AI Engine**, or
- On Windows, run the supplied `start_ai.bat` script manually.

The local AI server runs at:

```
http://127.0.0.1:5001
```

---

## 📁 Project Structure

| Path | Purpose |
|---|---|
| `/PythonAI` | Flask server, facial-matching logic, and fire-detection algorithms. |
| `/Website/Html` | Frontend pages for Admin, Public, Police, and Volunteer users. |
| `/Website/Css` | Styles and animations. |
| `/Website/javascrpit` | Frontend logic, API calls, and interactivity. |
| `/Website/Php` | Backend endpoints for database operations, authentication, and AI communication. |
| `/Website/Images` | Image assets. |
| `/Website/Uploads` | User-uploaded media. |
| `/db_schema_dump.sql` | Database schema used during setup. |
| `/start_ai.bat` | Windows startup script for the AI engine. |

---

## 🛡️ Security and Privacy

SearchAR uses **password hashing** and **role-based access control** to manage access to reports, evidence, and administrative dashboards.

---

## 📚 Academic Development Timeline

SearchAR was developed across two courses at **United International University (UIU)**.

| Phase | Course | Trimester | Work |
|---|---|---|---|
| UI/UX Design | Systems Analysis and Design Laboratory | [252] Summer 2025 | Mobile and web prototypes, user flows, and role-based dashboard layouts in Figma. |
| Implementation | Software Engineering Laboratory | [261] Spring 2026 | Team development and implementation of the community safety platform. |

---

## 👨‍💻 Team & Contribution

**Md. Najmul Hossain Nur**: *Team Leader and UI/UX Designer*
- UI/UX design, application flows, and dashboard layouts (Figma).
- Coordinated team delivery across the design and implementation phases.

> The application implementation was a team effort.

---

<div align="center">

⭐ If you find this project useful, consider giving it a star!

</div>
