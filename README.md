# 🚀 CareerLens AI – Predictive Career Intelligence Platform

**Your AI-powered guide to career readiness and placement success.**

CareerLens AI is an intelligent career guidance platform designed to help students understand their career readiness, identify skill gaps, explore suitable job roles, and follow personalized learning roadmaps.

It combines career analytics with Adaption AI-powered recommendations to help students make informed career decisions and prepare for industry opportunities.

---

## 🎯 Problem Statement

Students often struggle to understand whether they are ready for their desired job roles. They may lack clarity about:
- Which skills are required for specific job roles.
- What skills they are currently missing.
- How prepared they are for placements.
- Which learning activities they should prioritize.

CareerLens AI addresses these challenges through personalized career insights and structured learning recommendations.

## 💡 Our Solution

CareerLens AI provides a centralized platform where students can:
- Analyze their career readiness.
- Upload resumes for analysis.
- Identify skill gaps.
- Discover suitable target job roles.
- Receive personalized learning roadmaps.
- Track their learning progress.

## ✨ Key Features

### 1. Career Readiness Score
Evaluate career preparedness through student profile and skill information.

### 2. Resume Analysis
Upload resumes in PDF or DOCX format to extract relevant information for career assessment.

### 3. Intelligent Skill Gap Analysis
Identify missing skills and understand the competencies required for target roles.

### 4. Personalized Learning Roadmap
Generate structured learning recommendations to help students improve their career readiness.

### 5. Target Role Recommendations
Explore suitable job roles based on skills and career interests.

### 6. Progress Tracking
Monitor completed learning activities and track career preparation progress.

### 7. Adaption AI Integration
Use Adaption AI's Adaptive Data to power career-related recommendations and personalized learning insights.

---

## 🧠 Adaption AI Integration

Adaption AI is integrated into CareerLens AI to enhance its recommendation capabilities.

**Integration workflow:**

1. Connect the backend with the Adaption AI platform using secure API authentication.
2. Retrieve the `career_readiness_roadmaps` dataset.
3. Process and cache the dataset on the backend.
4. Match relevant career-readiness examples with student skills and target roles.
5. Generate skill insights and personalized roadmap recommendations.
6. Display the recommendations through the React frontend.

**Dataset details:**
- Dataset: `career_readiness_roadmaps`
- Dataset type: Instruction dataset
- Records: 1,000
- Domain: Career and workplace readiness

The integration is designed to make recommendations more relevant to students' career goals.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| AI Integration | Adaption AI |
| Resume Processing | PDF/DOCX parsing |
| API Communication | REST API |
| Development Tools | VS Code, Git, GitHub |

---

## 🏗️ Project Architecture

```text
CareerLens-AI/
│
├── backend/
│   ├── routers/
│   ├── services/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## ⚙️ Installation and Setup

### Prerequisites
- Python
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mohana08-ai/CareerLens.git
cd CareerLens
```

### 2. Set up the backend

```bash
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Configure your environment variables in a local `.env` file. Add your Adaption API credentials there. Never upload this file to GitHub.

Start the FastAPI application using the entry point configured in `backend/main.py`.

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## 🔐 Security

- API credentials are stored in environment variables.
- `.env` files are excluded through `.gitignore`.
- Uploaded resumes and local dataset cache are excluded from Git tracking.
- Sensitive credentials should never be committed to the repository.

## 🔮 Future Enhancements

- Advanced AI-based career predictions.
- More personalized job recommendations.
- Integration with job portals.
- Interview preparation assistance.
- Real-time placement readiness analytics.

## 👩‍💻 Developed By

**Mohana Praseetha Sri P R**

B.Tech – Artificial Intelligence and Data Science

Sri Krishna College of Technology

**GitHub:** https://github.com/mohana08-ai

---

## 🏆 Built for CodeDia 2026

CareerLens AI aims to bridge the gap between academic learning and industry expectations through intelligent career guidance, adaptive recommendations, and personalized learning paths.

**Prepare smarter. Identify your gaps. Build your career with confidence.**
