from typing import Literal

from pydantic import BaseModel, Field, field_validator

Gender = Literal["male", "female", "other"]
Goal = Literal["fat_loss", "muscle_gain", "maintenance"]
Experience = Literal["beginner", "intermediate", "advanced"]
ActivityLevel = Literal["sedentary", "light", "moderate", "active"]
DietType = Literal["vegetarian", "eggetarian", "non_vegetarian", "vegan"]
Equipment = Literal[
    "bodyweight", "dumbbells", "barbell", "machines",
    "cables", "resistance_bands", "kettlebell",
]
Injury = Literal[
    "knee", "lower_back", "shoulder", "wrist",
    "elbow", "ankle", "neck", "hip",
]


class ProfileRequest(BaseModel):
    age: int = Field(ge=14, le=90)
    gender: Gender
    height_cm: float = Field(ge=100, le=250)
    weight_kg: float = Field(ge=30, le=300)
    goal: Goal
    experience: Experience
    activity_level: ActivityLevel
    equipment: list[Equipment] = Field(min_length=1)
    diet_type: DietType
    injuries: list[Injury] = []

    @field_validator("equipment", "injuries")
    @classmethod
    def remove_duplicates(cls, value):
        return list(dict.fromkeys(value))
