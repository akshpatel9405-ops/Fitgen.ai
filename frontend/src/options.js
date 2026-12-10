// Choices shown in the profile form. `value` must match the backend schema.
export const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export const GOALS = [
  { value: "fat_loss", label: "Lose fat", hint: "Gentle calorie deficit" },
  { value: "muscle_gain", label: "Build muscle", hint: "Small calorie surplus" },
  { value: "maintenance", label: "Stay fit", hint: "Maintain weight" },
];

export const EXPERIENCE = [
  { value: "beginner", label: "Beginner", hint: "Under 6 months" },
  { value: "intermediate", label: "Intermediate", hint: "6 months to 2 years" },
  { value: "advanced", label: "Advanced", hint: "2+ years" },
];

export const ACTIVITY = [
  { value: "sedentary", label: "Mostly sitting", hint: "Little or no exercise" },
  { value: "light", label: "Lightly active", hint: "Exercise 1-3 days a week" },
  { value: "moderate", label: "Moderately active", hint: "Exercise 3-5 days a week" },
  { value: "active", label: "Very active", hint: "Hard exercise 6-7 days a week" },
];

export const EQUIPMENT = [
  { value: "bodyweight", label: "Bodyweight" },
  { value: "dumbbells", label: "Dumbbells" },
  { value: "barbell", label: "Barbell" },
  { value: "machines", label: "Machines" },
  { value: "cables", label: "Cables" },
  { value: "resistance_bands", label: "Resistance bands" },
  { value: "kettlebell", label: "Kettlebell" },
];

export const DIETS = [
  { value: "vegetarian", label: "Vegetarian" },
  { value: "eggetarian", label: "Eggetarian" },
  { value: "non_vegetarian", label: "Non-vegetarian" },
  { value: "vegan", label: "Vegan" },
];

export const INJURIES = [
  { value: "knee", label: "Knee" },
  { value: "lower_back", label: "Lower back" },
  { value: "shoulder", label: "Shoulder" },
  { value: "wrist", label: "Wrist" },
  { value: "elbow", label: "Elbow" },
  { value: "ankle", label: "Ankle" },
  { value: "neck", label: "Neck" },
  { value: "hip", label: "Hip" },
];

export const labelOf = (list, value) =>
  list.find((o) => o.value === value)?.label ?? value;
