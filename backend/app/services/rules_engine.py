"""Rules engine: all calorie / protein / water maths and safety limits live here.

No AI is involved. The AI layer may only *explain* these numbers later.
"""

ACTIVITY_FACTORS = {
    "sedentary": 1.2,    # desk job, little exercise
    "light": 1.375,      # light exercise 1-3 days/week
    "moderate": 1.55,    # moderate exercise 3-5 days/week
    "active": 1.725,     # hard exercise 6-7 days/week
}

# Never recommend less than this many kcal/day
CALORIE_FLOORS = {"male": 1500, "female": 1200, "other": 1350}

FAT_LOSS_DEFICIT = 0.20     # 20% below maintenance
MUSCLE_GAIN_SURPLUS = 0.10  # 10% above maintenance

PROTEIN_G_PER_KG = {"fat_loss": 2.0, "muscle_gain": 1.8, "maintenance": 1.6}
MAX_PROTEIN_SHARE_OF_CALORIES = 0.35


def calculate_bmr(gender: str, weight_kg: float, height_cm: float, age: int) -> float:
    """Mifflin-St Jeor equation."""
    base = 10 * weight_kg + 6.25 * height_cm - 5 * age
    if gender == "male":
        return base + 5
    if gender == "female":
        return base - 161
    return base - 78  # "other": midpoint of the two


def calculate_targets(profile: dict) -> dict:
    notes = []

    bmr = calculate_bmr(
        profile["gender"], profile["weight_kg"], profile["height_cm"], profile["age"]
    )
    tdee = bmr * ACTIVITY_FACTORS[profile["activity_level"]]

    goal = profile["goal"]
    calories = tdee

    if goal == "fat_loss":
        if profile["age"] < 18:
            notes.append(
                "Because you are under 18, we keep calories at maintenance "
                "instead of a deficit. Focus on training and food quality."
            )
        else:
            calories = tdee * (1 - FAT_LOSS_DEFICIT)
    elif goal == "muscle_gain":
        calories = tdee * (1 + MUSCLE_GAIN_SURPLUS)

    floor = CALORIE_FLOORS[profile["gender"]]
    if calories < floor:
        calories = floor
        notes.append(
            f"Your target was raised to the safe minimum of {floor} kcal per day."
        )

    protein = profile["weight_kg"] * PROTEIN_G_PER_KG[goal]
    protein = min(protein, calories * MAX_PROTEIN_SHARE_OF_CALORIES / 4)

    water = profile["weight_kg"] * 0.035
    if profile["activity_level"] in ("moderate", "active"):
        water += 0.5
    water = min(max(water, 2.0), 4.5)

    return {
        "bmr": round(bmr),
        "tdee": round(tdee),
        "calories": int(round(calories / 10.0) * 10),
        "protein_g": int(round(protein)),
        "water_l": round(water, 1),
        "notes": notes,
    }
