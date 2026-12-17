from fastapi import FastAPI, Query, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import pandas as pd
import re
import pymupdf

from io import BytesIO
from collections import Counter
from docx import Document
from pydantic import BaseModel



app = FastAPI(
    title="JobScope AI",
    description="Smart Job Market Analytics and Resume-Based Job Recommendation Platform",
    version="1.0.0"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================
# LOAD NAUKRI DATASET
# ==========================================

DATASET_PATH = "../dataset/naukri_categorized_jobs.csv"

df = pd.read_csv(DATASET_PATH)
df = df.fillna("")

print("Naukri dataset loaded:", len(df), "jobs")


# ==========================================
# LOCATION CLEANING
# ==========================================
# Raw data problems handled here:
#   * "Hybrid - Hyderabad" / "Remote - Pune"  -> work mode removed, city kept
#   * "Madhapur", "Uppal", "Rangareddy"       -> mapped to their city
#   * "New Delhi" / "Delhi"                   -> one city
#   * "Remote", "India"                       -> not cities, ignored
#   * One job listed in many cities           -> counted once per city

LOCATION_COLUMNS = [
    col for col in [
        "location_1", "location_2", "location_3",
        "location_4", "location_5", "location_6",
    ]
    if col in df.columns
]

LOCATION_ALIASES = {
    "madhapur": "Hyderabad",
    "uppal": "Hyderabad",
    "rangareddy": "Hyderabad",
    "medipalle": "Hyderabad",
    "secunderabad": "Hyderabad",
    "new delhi": "Delhi",
    "bengaluru": "Bangalore",
    "gurgaon": "Gurugram",
}

NON_CITY_LOCATIONS = {
    "remote", "india", "work from home", "wfh", "pan india",
    "anywhere in india",
}


def normalize_location(value):
    """Return a clean city name, or '' if the value is not a city."""

    text = str(value).strip()

    # Remove work-mode prefixes such as "Hybrid - " or "Remote - "
    text = re.sub(
        r"^(hybrid|remote|wfh)\s*[-–:]\s*",
        "",
        text,
        flags=re.IGNORECASE
    ).strip()

    text = re.sub(r"\s+", " ", text)
    key = text.casefold()

    if not key or key in NON_CITY_LOCATIONS:
        return ""

    return LOCATION_ALIASES.get(key, text.title())


def extract_cities(row):
    """Unique, ordered list of cities for one job row."""

    cities = []

    for column in LOCATION_COLUMNS:

        city = normalize_location(row[column])

        if city and city not in cities:
            cities.append(city)

    return cities


# Cities for every job (same row order as df)
JOB_CITIES = pd.Series(
    [extract_cities(row) for _, row in df[LOCATION_COLUMNS].iterrows()],
    index=df.index
)

# Number of JOBS per city (a job is counted once in each of its cities)
CITY_COUNTS = Counter(
    city for cities in JOB_CITIES for city in cities
)

print("Unique cities after cleaning:", len(CITY_COUNTS))


# ==========================================
# BUILD SKILL VOCABULARY FROM DATASET
# ==========================================

dataset_skill_lookup = {}

for skill_text in df["skills"]:

    skills = str(skill_text).split(",")

    for skill in skills:

        skill = re.sub(r"\s+", " ", skill).strip()

        if skill:

            normalized_skill = skill.casefold()

            dataset_skill_lookup.setdefault(
                normalized_skill,
                skill
            )

DATASET_SKILLS = list(dataset_skill_lookup.values())

print("Unique dataset skills:", len(DATASET_SKILLS))


# ==========================================
# SKILL ALIAS NORMALIZATION
# ==========================================

SKILL_ALIASES = {
    "phyton": "python",
    "pyhton": "python",
    "react je": "react.js",
    "react js": "react.js",
    "reactjs": "react.js",
    "node js": "node.js",
    "nodejs": "node.js",
    "mongo db": "mongodb",
    "mongdb": "mongodb",
    "js": "javascript",
}


def normalize_resume_text(text):

    normalized = str(text).casefold()

    for alias, canonical in sorted(
        SKILL_ALIASES.items(),
        key=lambda item: len(item[0]),
        reverse=True
    ):

        pattern = r"(?<!\w)" + re.escape(alias) + r"(?!\w)"

        normalized = re.sub(
            pattern,
            canonical,
            normalized
        )

    return normalized


# ==========================================
# CANONICAL SKILL NAME NORMALIZATION
# ==========================================

SKILL_NAME_ALIASES = {
    "react": "react.js",
    "reactjs": "react.js",
    "react js": "react.js",

    "express": "express.js",
    "expressjs": "express.js",
    "express js": "express.js",

    "html": "html5",
    "css": "css3",

    "js": "javascript",

    "nodejs": "node.js",
    "node js": "node.js",

    "mongo db": "mongodb",
}


def normalize_skill_name(skill):

    normalized = re.sub(
        r"\s+",
        " ",
        str(skill).strip().casefold()
    )

    return SKILL_NAME_ALIASES.get(
        normalized,
        normalized
    )


# ==========================================
# IGNORED SKILLS
# ==========================================

IGNORED_SKILLS = {
    "design",
    "writing",
    "selection",
    "education",
    "developer",
    "pdf",
    "end",
    "as",
    "s",
    "data",
    "tools",
    "languages",
    "computer",
    "technical",
    "core",
    "front",
    "backend",
    "stack",
    "science",
    "google",
    "production",
    "testing",
    "time",
    "communication",
    "integration",
    "schema",
    "analytics",
    "api",
    "rest",
    "node",
    "full stack",
    "full stack developer",
    "mern",
    "mern stack",
    "technical skills",
    "job description",
    "simulation",
    "computer science",
    "code",
    "apis",
    "web technologies",
    "problem-solving",
}


# ==========================================
# RESUME SKILL EXTRACTION FUNCTION
# ==========================================

def extract_skills(resume_text):

    # Normalize spelling variations and aliases
    text = normalize_resume_text(resume_text)

    matched_skills = []

    for skill in DATASET_SKILLS:

        normalized_skill = skill.casefold().strip()

        # Ignore generic or very short entries
        if normalized_skill in IGNORED_SKILLS:
            continue

        if len(normalized_skill) < 3:
            continue

        pattern = (
            r"(?<![a-zA-Z0-9])"
            + re.escape(normalized_skill)
            + r"(?![a-zA-Z0-9])"
        )

        if re.search(pattern, text):
            matched_skills.append(skill)

    # Remove shorter skills when they are part of a longer skill phrase
    final_skills = []

    for skill in matched_skills:

        skill_lower = skill.casefold()

        is_part_of_longer_skill = any(
            skill_lower != other.casefold()
            and re.search(
                r"(?<![a-zA-Z0-9])"
                + re.escape(skill_lower)
                + r"(?![a-zA-Z0-9])",
                other.casefold()
            )
            for other in matched_skills
        )

        if not is_part_of_longer_skill:
            final_skills.append(skill)

    return final_skills


# ==========================================
# HOME API
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Welcome to JobScope AI!",
        "status": "Backend is running successfully"
    }


# ==========================================
# HEALTH API
# ==========================================

@app.get("/health")
def health_check():

    return {
        "status": "healthy"
    }


# ==========================================
# GET ALL JOBS
# ==========================================

@app.get("/jobs")
def get_jobs(
    limit: int = Query(default=20, ge=1, le=100),
    skip: int = Query(default=0, ge=0)
):

    jobs = df.iloc[skip:skip + limit]

    return {
        "total_jobs": len(df),
        "returned_jobs": len(jobs),
        "jobs": jobs.to_dict(orient="records")
    }


# ==========================================
# FILTER JOBS BY LOCATION
# ==========================================

@app.get("/jobs/location/{location}")
def jobs_by_location(location: str):

    # Clean the requested location the same way as the dataset
    city = normalize_location(location)

    if not city:
        return {
            "selected_location": location,
            "total_matching_jobs": 0,
            "jobs": []
        }

    mask = JOB_CITIES.apply(
        lambda cities: city in cities
    )

    result = df[mask]

    return {
        "selected_location": city,
        "total_matching_jobs": len(result),
        "jobs": result.to_dict(orient="records")
    }


# ==========================================
# FILTER JOBS BY CATEGORY
# ==========================================

@app.get("/jobs/category/{category}")
def jobs_by_category(category: str):

    result = df[
        df["category"].astype(str).str.lower()
        == category.lower()
    ]

    return {
        "selected_category": category,
        "total_matching_jobs": len(result),
        "jobs": result.to_dict(orient="records")
    }


# ==========================================
# DASHBOARD SUMMARY API
# ==========================================

@app.get("/dashboard/summary")
def dashboard_summary():

    return {
        "total_jobs": int(len(df)),
        "total_companies": int(df["company"].nunique()),
        "total_categories": int(df["category"].nunique()),
        "total_locations": int(len(CITY_COUNTS))
    }


# ==========================================
# CATEGORY DISTRIBUTION API
# ==========================================

@app.get("/dashboard/categories")
def category_distribution():

    result = (
        df["category"]
        .value_counts()
        .reset_index()
    )

    result.columns = ["category", "job_count"]

    return result.to_dict(orient="records")


# ==========================================
# TOP SKILLS API
# ==========================================

@app.get("/dashboard/skills")
def top_skills():

    all_skills = []

    for skill_text in df["skills"]:

        skills = str(skill_text).split(",")

        for skill in skills:

            skill = skill.strip().lower()

            if skill:
                all_skills.append(skill)

    skill_counts = Counter(all_skills)

    result = [
        {
            "skill": skill,
            "job_count": count
        }
        for skill, count in skill_counts.most_common(20)
    ]

    return result


# ==========================================
# TOP LOCATIONS API
# ==========================================

@app.get("/dashboard/locations")
def top_locations():

    # Every cleaned city, sorted by number of jobs
    return [
        {
            "location": city,
            "job_count": count
        }
        for city, count in CITY_COUNTS.most_common()
    ]


# ==========================================
# EXPERIENCE DISTRIBUTION API
# ==========================================

@app.get("/dashboard/experience")
def experience_distribution():

    result = (
        df["experience"]
        .value_counts()
        .head(20)
        .reset_index()
    )

    result.columns = ["experience", "job_count"]

    return result.to_dict(orient="records")


# ==========================================
# RESUME ANALYZER API
# ==========================================

@app.post("/resume/analyze")
async def analyze_resume(file: UploadFile = File(...)):

    # Check file extension
    filename = file.filename or ""

    extension = (
        filename.lower().rsplit(".", 1)[-1]
        if "." in filename
        else ""
    )

    if extension not in ["pdf", "docx"]:

        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    # Read uploaded file
    file_content = await file.read()

    # Check file size (5 MB maximum)
    if len(file_content) > 5 * 1024 * 1024:

        raise HTTPException(
            status_code=400,
            detail="File size must be less than 5 MB."
        )

    if not file_content:

        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    try:

        extracted_text = ""

        # Extract text from PDF
        if extension == "pdf":

            pdf_document = pymupdf.open(
                stream=file_content,
                filetype="pdf"
            )

            try:

                extracted_text = "\n".join(
                    page.get_text()
                    for page in pdf_document
                )

            finally:
                pdf_document.close()

        # Extract text from DOCX
        elif extension == "docx":

            document = Document(BytesIO(file_content))

            extracted_text = "\n".join(
                paragraph.text
                for paragraph in document.paragraphs
            )

            # Also extract text from tables
            for table in document.tables:

                for row in table.rows:

                    extracted_text += "\n" + " ".join(
                        cell.text
                        for cell in row.cells
                    )

        # Clean extracted text
        extracted_text = re.sub(
            r"\s+",
            " ",
            extracted_text
        ).strip()

        if not extracted_text:

            raise HTTPException(
                status_code=400,
                detail="No readable text found in the resume. Scanned PDFs may require OCR."
            )

        # Extract skills using Naukri dataset vocabulary
        extracted_skills = extract_skills(extracted_text)

        # Return analysis result
        return {
            "message": "Resume analyzed successfully",
            "filename": filename,
            "file_type": extension,
            "extracted_text": extracted_text,
            "word_count": len(extracted_text.split()),
            "skills": extracted_skills
        }

    except HTTPException:
        raise

    except Exception as e:

        print("FILE READING ERROR:", repr(e))

        raise HTTPException(
            status_code=400,
            detail=f"Unable to read file: {str(e)}"
        )


# ==========================================
# JOB RECOMMENDATION REQUEST MODEL
# ==========================================

class RecommendationRequest(BaseModel):
    skills: list[str]


# ==========================================
# JOB RECOMMENDATION API
# ==========================================

@app.post("/recommendations")
def recommend_jobs(
    request: RecommendationRequest,
    limit: int = Query(default=20, ge=1, le=100)
):

    # Normalize candidate skills
    candidate_skills = {
        normalize_skill_name(skill)
        for skill in request.skills
        if str(skill).strip()
    }

    if not candidate_skills:

        raise HTTPException(
            status_code=400,
            detail="No skills provided. Please analyze a resume first."
        )

    recommendations = []

    # Compare candidate skills with every job
    for job_index, job in df.iterrows():

        job_skills = [
            skill.strip()
            for skill in str(job.get("skills", "")).split(",")
            if skill.strip()
        ]

        # Remove duplicate skills while preserving original names
        unique_job_skills = {}

        for skill in job_skills:

            normalized_skill = normalize_skill_name(skill)

            unique_job_skills.setdefault(
                normalized_skill,
                skill
            )

        job_skills = list(unique_job_skills.values())

        if not job_skills:
            continue

        # Normalize required job skills
        required_skills = {
            normalize_skill_name(skill)
            for skill in job_skills
        }

        # Find matched skills
        matched_skills = [
            skill
            for skill in job_skills
            if normalize_skill_name(skill) in candidate_skills
        ]

        # Find missing skills
        missing_skills = [
            skill
            for skill in job_skills
            if normalize_skill_name(skill) not in candidate_skills
        ]

        # Calculate skill match percentage
        match_score = round(
            (
                len(required_skills.intersection(candidate_skills))
                / len(required_skills)
            ) * 100,
            2
        )

        # Cleaned city list for this job
        locations = JOB_CITIES[job_index]

        # Prepare recommendation result
        recommendations.append({

            "job_title": job.get("job_title", ""),
            "company": job.get("company", ""),
            "location": ", ".join(locations),
            "description": job.get("description", ""),
            "experience": job.get("experience", ""),

            "required_skills": job_skills,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,

            "match_score": match_score,

            "apply_url": (
                job.get("apply_url", "")
                or job.get("job_link", "")
                or job.get("job_url", "")
            )
        })

    # Sort jobs by highest match percentage
    recommendations.sort(
        key=lambda job: job["match_score"],
        reverse=True
    )

    # Return top matching jobs
    return {

        "message": "Job recommendations generated successfully",

        "candidate_skills": list(candidate_skills),

        "total_jobs_analyzed": len(df),

        "total_recommendations": min(
            len(recommendations),
            limit
        ),

        "recommendations": recommendations[:limit]
    }