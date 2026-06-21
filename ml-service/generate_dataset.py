import random
import pandas as pd
import os

os.makedirs("data", exist_ok=True)

diagnosis_profiles = {
    "Fever": (2, 6),
    "Fracture": (5, 12),
    "Pneumonia": (7, 18),
    "Diabetes": (6, 15),
    "Cardiac": (10, 25),
    "Stroke": (12, 30),
    "Surgery": (5, 20),
    "Asthma": (2, 8),
    "Infection": (4, 14),
    "Kidney": (8, 22),
}

rows = []

for _ in range(5000):
    age = random.randint(1, 95)
    gender = random.choice(["Male", "Female", "Other"])
    diagnosis = random.choice(list(diagnosis_profiles.keys()))

    min_stay, max_stay = diagnosis_profiles[diagnosis]
    expected_stay = random.randint(min_stay, max_stay)

    age_factor = 0
    if age > 70:
        age_factor = random.randint(2, 6)
    elif age > 50:
        age_factor = random.randint(1, 4)

    noise = random.randint(-2, 4)
    actual_stay = max(1, expected_stay + age_factor + noise)

    days_remaining = max(0, actual_stay - random.randint(0, expected_stay))

    discharged_in_24h = 1 if days_remaining <= 1 else 0

    rows.append({
        "age": age,
        "gender": gender,
        "diagnosis": diagnosis,
        "expected_stay": expected_stay,
        "actual_stay": actual_stay,
        "days_remaining": days_remaining,
        "discharged_in_24h": discharged_in_24h,
    })

df = pd.DataFrame(rows)
df.to_csv("data/patient_data.csv", index=False)

print("Generated data/patient_data.csv")
print(df.head())