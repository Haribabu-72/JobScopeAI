# 🚀 JobScope AI

### Smart Job Market Intelligence & Resume-Based Job Recommendations

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Pandas-150458?style=for-the-badge&logo=pandas&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
</p>

---

## 💡 About The Project

**JobScope AI** is a job market analytics platform built on a real dataset of **2,689 Naukri job listings**. It helps job seekers understand what the market demands and find jobs that match their own skills.

With JobScope AI you can:

- Explore job market trends through an interactive dashboard.
- See which skills, cities and categories are in demand.
- Upload your resume and extract your skills automatically.
- Get job recommendations matched to your resume.

---

## ✨ Key Features

### 📊 1. Dashboard
- Summary cards for the overall job market.
- Job categories (IT vs Non-IT) shown in charts.
- Top in-demand skills.
- Job counts per city, with a location search.
- Experience-level distribution.

### 📄 2. Resume Analyzer
- Upload a resume in **PDF or DOCX** format (max 5 MB).
- Extracts the text and detects skills by matching against the Naukri skill vocabulary.
- Shows the extracted skills and the full resume text.

### 🎯 3. Job Recommendations
- Matches the skills found in your resume against job listings.
- Returns the best-matching jobs with direct links to the Naukri listings.

### 🧹 4. Data Preprocessing
- Cleans raw scraped data and removes duplicates and missing values.
- Categorizes each job as IT or Non-IT.
- Normalizes locations (for example, *Hybrid - Hyderabad* and *Madhapur* both become *Hyderabad*).

---

## 🛠️ Technology Stack

| Layer | Technologies |
| ----- | ------------ |
| Frontend | React, Vite, Tailwind CSS, React Router DOM, Recharts, Lucide React |
| Backend | Python, FastAPI, Uvicorn |
| Data & NLP | Pandas, PyMuPDF (PDF parsing), python-docx (DOCX parsing) |
| Dataset | Naukri job listings (CSV / XLSX) |
| Tools | VS Code, Git, GitHub, Postman |

---

## 🏗️ Application Architecture

```mermaid
flowchart TD
    A[Raw Naukri Dataset] --> B[Cleaning & Categorization Scripts]
    B --> C[naukri_categorized_jobs.csv]
    C --> D[FastAPI Backend]
    E[User] --> F[React Frontend]
    F -->|Resume upload| D
    F -->|Dashboard requests| D
    D -->|Skills, analytics, matched jobs| F
```

### How It Works

1. The raw Naukri dataset is cleaned and categorized by the preprocessing scripts.
2. The FastAPI backend loads the final dataset and builds a skill vocabulary from it.
3. The user uploads a resume, and the backend extracts the text and detects skills.
4. The skills are saved in the browser session and sent to the recommendation endpoint.
5. The user sees matching jobs and market analytics on the dashboard.

---

## 📂 Project Structure

```text
JobScopeAI/
│
├── backend/
│   ├── analyze_dataset.py
│   ├── check_dataset.py
│   ├── clean_dataset.py
│   ├── categorize_jobs.py
│   ├── main.py              # FastAPI application
│   └── requirements.txt
│
├── dataset/
│   └── naukri_jobs.xlsx     # Raw dataset (cleaned CSVs are generated)
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Sidebar
│   │   ├── pages/           # Dashboard, ResumeAnalyzer, JobRecommendations
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Haribabu-72/JobScopeAI.git
cd JobScopeAI
```

### 2. Setup the Backend

```bash
cd backend
pip install -r requirements.txt
```

Generate the processed datasets (run once):

```bash
python clean_dataset.py
python categorize_jobs.py
```

Start the API server:

```bash
uvicorn main:app --reload
```

The backend runs at `http://127.0.0.1:8000` and the interactive API docs are at `http://127.0.0.1:8000/docs`.

### 3. Setup the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

> The backend only allows requests from `http://localhost:5173`, so keep the default Vite port.

---

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
| ------ | -------- | ------- |
| GET | `/health` | Check that the API is running |
| GET | `/jobs` | List jobs |
| GET | `/jobs/location/{location}` | Jobs in a given city |
| GET | `/jobs/category/{category}` | Jobs in a given category |
| GET | `/dashboard/summary` | Overall market summary |
| GET | `/dashboard/categories` | Job category counts |
| GET | `/dashboard/skills` | Top in-demand skills |
| GET | `/dashboard/locations` | Jobs per city |
| GET | `/dashboard/experience` | Experience-level distribution |
| POST | `/resume/analyze` | Upload a resume and extract skills |
| POST | `/recommendations` | Get jobs matched to skills |

---

## 🚀 Future Enhancements

- [ ] Smarter skill matching with NLP / embeddings.
- [ ] Skill-gap analysis for a target job role.
- [ ] Salary insights and trends.
- [ ] Save and bookmark jobs.
- [ ] Deployment of the frontend and backend.

---

## 👨‍💻 Author

**Haribabu**

GitHub: [@Haribabu-72](https://github.com/Haribabu-72)

---

<p align="center">
  <b>⭐ If you find JobScope AI useful, consider giving this repository a star!</b>
</p>
