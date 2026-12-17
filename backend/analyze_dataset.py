
import pandas as pd
from collections import Counter

# Load cleaned dataset
df = pd.read_csv("../dataset/naukri_cleaned_all.csv")

print("\n========== JOBSCOPE AI DATA ANALYSIS ==========")

# 1. Total records
print("\n1. TOTAL JOB RECORDS")
print("Total jobs:", len(df))

# 2. Category distribution
print("\n2. JOB CATEGORY DISTRIBUTION")
print(df["category"].value_counts())

# 3. Most common job titles
print("\n3. TOP 15 JOB TITLES")
print(df["job_title"].value_counts().head(15))

# 4. Most common skills
print("\n4. TOP 20 SKILLS")

all_skills = []

for skill_text in df["skills"].dropna():
    skills = str(skill_text).split(",")

    for skill in skills:
        skill = skill.strip()

        if skill:
            all_skills.append(skill.lower())

skill_counts = Counter(all_skills)

for skill, count in skill_counts.most_common(20):
    print(f"{skill}: {count}")

# 5. Most common locations
print("\n5. TOP 15 LOCATIONS")

all_locations = []

for location_text in df["location"].dropna():
    locations = str(location_text).split(",")

    for location in locations:
        location = location.strip()

        if location:
            all_locations.append(location.lower())

location_counts = Counter(all_locations)

for location, count in location_counts.most_common(15):
    print(f"{location}: {count}")

# 6. Experience distribution
print("\n6. EXPERIENCE DISTRIBUTION")
print(df["experience"].value_counts().head(20))

# 7. Missing values
print("\n7. MISSING VALUES")
print(df.isnull().sum())

# 8. Duplicate job links
print("\n8. DUPLICATE JOB LINKS")
print(df["job_link"].duplicated().sum())

print("\n========== ANALYSIS COMPLETED ==========")
