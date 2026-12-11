SearchAR 🚀
A community-driven web platform for missing-person reporting, crime reporting, and public safety, bringing together citizens, volunteers, law enforcement, and AI-assisted tools.
🎨 Figma Design Prototypes
Explore the mobile and website UI/UX prototypes:
Design	Figma prototype
📱 Mobile application	Open Mobile App Prototype
💻 Website	Open Website Prototype


The Figma links showcase the design work. The repository contains the team's web platform implementation.

View Source Code on GitHub
📚 Academic Development Timeline
SearchAR was developed across two academic courses at United International University (UIU).
Phase	Course	Trimester	Work
UI/UX design	Systems Analysis and Design Laboratory	[252] Summer 2025	Mobile and web prototypes, user flows, and role-based dashboard layouts in Figma.
Application implementation	Software Engineering Laboratory	[261] Spring 2026	Team development and implementation of the community safety platform.


Personal Contribution
MD. NAJMUL HOSSAIN NUR — Team Leader and UI/UX Designer
- Personal contribution: UI/UX design, application flows, and dashboard layouts.
- Team coordination: Coordinated team delivery across the design and implementation phases.
- Design tool: Figma.
SearchAR's application implementation was a team effort.
🌟 Key Features
🧠 AI-Assisted Facial Matching
- Upload a missing person's photo for potential-match searches using the Python AI engine and DeepFace.
- Process uploaded images and connected CCTV/webcam feeds to identify potential matches.
- Display flagged matches in the Admin dashboard for review and verification.
🔥 Fire and Incident Detection
- Analyze connected camera frames using OpenCV and contour-based detection to identify potential fire hazards.
- Present incident alerts with snapshots, location information, and detection details.
👥 Multi-Tier User Roles
- General Public: Submit missing-person reports and crime clues, view available public camera feeds, and donate to causes.
- Volunteers: Verify clues, perform ground checks, earn achievement badges, and progress through volunteer ranks.
- Police / Law Enforcement: Review verified evidence, manage emergency broadcast requests, and update case status.
- Admin: Manage platform users, withdrawal requests, reports, and AI monitoring.
📹 Community Camera Broadcasting
- Users can contribute CCTV or webcam feeds to the platform.
- The Python AI engine processes connected feeds for potential missing-person matches or hazards.
💬 Interactive Support Chatbot
- Homepage chatbot assistance for navigation, donations, and reporting.
- Admin Reply integration for responding to user queries from the dashboard.
🛠️ Technology Stack
Component	Technologies
Frontend	HTML5, CSS, JavaScript (ES6+)
Backend	PHP 8+
AI microservice	Python 3, Flask, OpenCV, DeepFace
Database	MySQL
UI/UX design	Figma
Local development	XAMPP on Windows/Linux


🚀 Getting Started
Prerequisites
1. Install XAMPP with Apache, PHP, and MySQL.
2. Install Python 3 and make it available from your terminal.
3. Install the Python packages used by the AI engine:
   pip install flask flask-cors opencv-python requests deepface tf-keras
1. Clone the Repository
Place the repository in your XAMPP htdocs directory. The following example uses C:\xampp\htdocs\Searchar:
git clone https://github.com/md-najmul-hossain-nur/Searchar.git Searchar
Run this command from your XAMPP htdocs directory so the application paths match the examples below.
2. Set Up the Database
1. Start Apache and MySQL from the XAMPP Control Panel.
2. Open phpMyAdmin.
3. Create a database named searchar.
4. Import the repository's db_schema_dump.sql file to create the database tables.
3. Open the Platform
With Apache and MySQL running, open:

SearchAR Local Homepage
4. Start the AI Engine
From the Admin dashboard, select Start Python AI Engine.

Alternatively, on Windows, run the supplied start_ai.bat script manually.

The local AI server uses:

http://127.0.0.1:5001
📁 Project Structure
Path	Purpose
/PythonAI	Flask server, facial-matching logic, and fire-detection algorithms.
/Website/Html	Frontend pages for Admin, Public, Police, and Volunteer users.
/Website/Css	Styles and animations.
/Website/javascrpit	Frontend logic, API calls, and interactivity.
/Website/Php	Backend endpoints for database operations, authentication, and AI communication.
/Website/Images	Image assets.
/Website/Uploads	User-uploaded media.
/db_schema_dump.sql	Database schema used during setup.
/start_ai.bat	Windows startup script for the AI engine.


🛡️ Security and Privacy
SearchAR uses password hashing and role-based access controls to manage access to reports, evidence, and administrative dashboards.
Built as a team project to support community safety. 💛
