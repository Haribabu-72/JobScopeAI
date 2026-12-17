
import pandas as pd
import re

# ==========================================
# 1. LOAD ORIGINAL NAUKRI DATASET
# ==========================================

file_path = "../dataset/naukri_jobs.xlsx"

df = pd.read_excel(
    file_path,
    sheet_name="naukri (1)"
)

print("Original dataset shape:", df.shape)


# ==========================================
# 2. CLEAN TEXT VALUES
# ==========================================

def clean_text(value):

    if pd.isna(value):
        return ""

    value = str(value).strip()

    if value.lower() in ["nan", "none", "null", "n/a", ""]:
        return ""

    value = re.sub(r"\s+", " ", value)

    return value


# Clean all original text columns
for column in df.columns:
    df[column] = df[column].apply(clean_text)


# ==========================================
# 3. REMOVE INVALID JOB RECORDS
# ==========================================

# Remove records without a job link
df = df[df["Job Link"] != ""]

# Remove records without a job title
df = df[df["Job Title"] != ""]

print("Records after removing empty job details:", len(df))


# ==========================================
# 4. REMOVE DUPLICATE JOB LINKS
# ==========================================

before = len(df)

df = df.drop_duplicates(
    subset=["Job Link"],
    keep="first"
).copy()

print("Duplicate records removed:", before - len(df))


# ==========================================
# 5. PRESERVE INDIVIDUAL LOCATIONS
# ==========================================

location_columns = [
    "Location 1",
    "Location 2",
    "Location 3",
    "Location 4",
    "Location 5",
    "Location 6"
]

# Keep each location separately
for i, column in enumerate(location_columns, start=1):

    df[f"location_{i}"] = df[column]


# ==========================================
# 6. CREATE COMBINED LOCATION COLUMN
# ==========================================

def combine_locations(row):

    locations = []

    for column in location_columns:

        value = clean_text(row[column])

        # Avoid duplicate locations
        if value and value.lower() not in [
            loc.lower() for loc in locations
        ]:
            locations.append(value)

    return ", ".join(locations)


df["location"] = df.apply(
    combine_locations,
    axis=1
)


# ==========================================
# 7. COMBINE SIX SKILL COLUMNS
# ==========================================

skill_columns = [
    "Skill 1",
    "Skill 2",
    "Skill 3",
    "Skill 4",
    "Skill 5",
    "Skill 6"
]


def combine_skills(row):

    skills = []

    for column in skill_columns:

        value = clean_text(row[column])

        if value and value.lower() not in [
            skill.lower() for skill in skills
        ]:
            skills.append(value)

    return ", ".join(skills)


df["skills"] = df.apply(
    combine_skills,
    axis=1
)


# ==========================================
# 8. CREATE STANDARDIZED JOB COLUMNS
# ==========================================

df["job_title"] = df["Job Title"]
df["company"] = df["Company Name"]
df["description"] = df["Job Discrpition"]
df["experience"] = df["Year Exp"]
df["company_rating"] = df["Rating"]
df["company_reviews"] = df["Review"]
df["posted_age"] = df["Job Posted"]
df["job_link"] = df["Job Link"]


# ==========================================
# 9. CLASSIFY POSSIBLE IT JOBS
# ==========================================

it_keywords = [
    "software",
    "developer",
    "programmer",
    "python",
    "java",
    "javascript",
    "react",
    "frontend",
    "front end",
    "backend",
    "back end",
    "full stack",
    "web developer",
    "mobile developer",
    "data scientist",
    "data analyst",
    "data engineer",
    "machine learning",
    "artificial intelligence",
    "deep learning",
    "cloud",
    "devops",
    "aws",
    "azure",
    "cyber security",
    "cybersecurity",
    "network engineer",
    "database",
    "sql",
    "power bi",
    "tableau",
    "qa engineer",
    "software tester",
    "automation tester",
    "ui developer",
    "ux designer",
    "technical support",
    "system administrator",
    "it support",
    "embedded",
    "firmware",
    "blockchain",
    "computer vision",
    "nlp",
    "big data",
    "information technology",
    "technology"
]


def classify_job(row):

    text = (
        str(row["job_title"]) + " " +
        str(row["skills"]) + " " +
        str(row["description"])
    ).lower()

    for keyword in it_keywords:

        if keyword in text:
            return "IT"

    return "Other"


df["category"] = df.apply(
    classify_job,
    axis=1
)


# ==========================================
# 10. CREATE UNIQUE JOB IDs
# ==========================================

df.insert(
    0,
    "job_id",
    range(1, len(df) + 1)
)


# ==========================================
# 11. SELECT FINAL PROJECT COLUMNS
# ==========================================

final_columns = [
    "job_id",
    "job_title",
    "company",

    # Individual locations for filtering
    "location_1",
    "location_2",
    "location_3",
    "location_4",
    "location_5",
    "location_6",

    # Combined location for display
    "location",

    "description",
    "skills",
    "experience",
    "category",
    "posted_age",
    "job_link",
    "company_rating",
    "company_reviews"
]

cleaned = df[final_columns].copy()


# ==========================================
# 12. SAVE ALL CLEANED JOBS
# ==========================================

cleaned.to_csv(
    "../dataset/naukri_cleaned_all.csv",
    index=False,
    encoding="utf-8-sig"
)


# ==========================================
# 13. SAVE POSSIBLE IT JOBS FOR REVIEW
# ==========================================

it_jobs = cleaned[
    cleaned["category"] == "IT"
].copy()

it_jobs.to_csv(
    "../dataset/naukri_it_review.csv",
    index=False,
    encoding="utf-8-sig"
)


# ==========================================
# 14. DISPLAY CLEANING REPORT
# ==========================================

print("\n========== JOBSCOPE AI ==========")

print("\nCLEANING REPORT")

print("Original records:", 2698)

print("Cleaned records:", len(cleaned))

print("Possible IT jobs:", len(it_jobs))

print(
    "Other jobs:",
    len(cleaned) - len(it_jobs)
)


# ==========================================
# 15. DISPLAY LOCATION INFORMATION
# ==========================================

print("\nLOCATION COLUMN CHECK")

print(
    cleaned[
        [
            "location_1",
            "location_2",
            "location_3",
            "location"
        ]
    ].head(10).to_string(index=False)
)


# ==========================================
# 16. DISPLAY SKILL INFORMATION
# ==========================================

print("\nCOMBINED SKILLS")

print(
    cleaned[
        ["job_title", "skills"]
    ].head(10).to_string(index=False)
)


# ==========================================
# 17. DISPLAY IT JOB SAMPLES
# ==========================================

print("\nPOSSIBLE IT JOB TITLES")

print(
    it_jobs["job_title"]
    .head(20)
    .to_string(index=False)
)


# ==========================================
# 18. CHECK MISSING VALUES
# ==========================================

print("\nMISSING VALUES")

print(cleaned.isnull().sum())


# ==========================================
# 19. COMPLETION MESSAGE
# ==========================================

print("\nGENERATED FILES")

print("1. naukri_cleaned_all.csv")
print("2. naukri_it_review.csv")

print("\nDataset cleaning completed!")
print("================================")
