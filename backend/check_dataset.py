
import pandas as pd

# Dataset file location
file_path = "../dataset/naukri_jobs.xlsx"

# Read Excel file
df = pd.read_excel(file_path, sheet_name="naukri (1)")

# Display basic information
print("\n========== JOBSCOPE AI ==========")

print("\nDataset loaded successfully!")

print("\nDataset shape:")
print(df.shape)

print("\nColumn names:")
print(df.columns.tolist())

print("\nFirst 5 job records:")
print(df.head())

print("\nMissing values:")
print(df.isnull().sum())

print("\n=================================")
