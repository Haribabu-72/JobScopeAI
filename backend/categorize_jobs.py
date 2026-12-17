
import pandas as pd

# Load cleaned dataset
df = pd.read_csv("../dataset/naukri_cleaned_all.csv")

# ==========================================
# CATEGORY KEYWORDS
# ==========================================

categories = {
    "Software Development": [
        "software developer",
        "software engineer",
        "application developer",
        "application development",
        "full stack",
        "frontend",
        "front end",
        "backend",
        "back end",
        "web developer",
        "mobile developer",
        "react",
        "javascript",
        "java developer",
        "python developer",
        "programmer",
        "custom software engineer",
        "application lead"
    ],

    "Data Science & Analytics": [
        "data scientist",
        "data analyst",
        "machine learning",
        "artificial intelligence",
        "deep learning",
        "data analysis",
        "power bi",
        "tableau",
        "computer vision",
        "natural language processing",
        "nlp"
    ],

    "Cloud & DevOps": [
        "devops",
        "cloud engineer",
        "cloud computing",
        "aws",
        "azure",
        "google cloud",
        "kubernetes",
        "docker",
        "site reliability",
        "sre"
    ],

    "Testing & QA": [
        "qa engineer",
        "quality assurance",
        "software tester",
        "automation tester",
        "manual testing",
        "selenium",
        "test engineer",
        "performance testing"
    ],

    "Database & Data Engineering": [
        "data engineer",
        "data platform",
        "data architect",
        "data warehousing",
        "database administrator",
        "database developer",
        "sql server",
        "plsql",
        "oracle database",
        "etl"
    ],

    "Cybersecurity & Networking": [
        "cyber security",
        "cybersecurity",
        "information security",
        "network engineer",
        "network administrator",
        "security analyst",
        "penetration testing",
        "firewall"
    ],

    "IT Support & Administration": [
        "technical support",
        "it support",
        "system administrator",
        "systems administrator",
        "application support engineer",
        "desktop support",
        "service desk",
        "help desk"
    ]
}

# ==========================================
# CLASSIFICATION FUNCTION
# ==========================================

def classify_job(row):

    title = str(row["job_title"]).lower()
    skills = str(row["skills"]).lower()
    description = str(row["description"]).lower()

    # Job title gets priority over skills and description.
    for category, keywords in categories.items():

        for keyword in keywords:

            if keyword in title:
                return category

    # Check skills and description next.
    text = skills + " " + description

    for category, keywords in categories.items():

        for keyword in keywords:

            if keyword in text:
                return category

    # Use the previous broad IT classification
    if str(row["category"]).lower() == "it":
        return "Other IT"

    return "Non-IT"


# ==========================================
# APPLY CLASSIFICATION
# ==========================================

df["category"] = df.apply(
    classify_job,
    axis=1
)

# ==========================================
# DISPLAY RESULTS
# ==========================================

print("\n========== JOB CATEGORY REPORT ==========")

print("\nCategory counts:")

print(df["category"].value_counts())

print("\nSample jobs from each category:")

for category in df["category"].unique():

    print(f"\n{category}:")

    print(
        df[df["category"] == category]["job_title"]
        .head(5)
        .to_string(index=False)
    )

# ==========================================
# SAVE FINAL CATEGORY DATASET
# ==========================================

df.to_csv(
    "../dataset/naukri_categorized_jobs.csv",
    index=False,
    encoding="utf-8-sig"
)

print("\nCategorized dataset saved successfully!")
