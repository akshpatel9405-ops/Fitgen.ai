import { useEffect, useMemo, useState } from "react";
import { ACTIVITY, DIETS, EXPERIENCE, labelOf } from "./options";
import { api } from "./api";

const cap = (s = "") => s ? s.charAt(0).toUpperCase() + s.slice(1) : "—";
const list = (items = [], empty = "None") => items.length ? items.map((i) => cap(i.replace(/_/g, " "))).join(", ") : empty;
const today = () => new Date().toLocaleDateString("en-CA");
const localDateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const safeRead = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return {
      workouts: Array.isArray(value?.workouts) ? value.workouts : fallback.workouts,
      meals: Array.isArray(value?.meals) ? value.meals : fallback.meals,
      checkins: Array.isArray(value?.checkins) ? value.checkins : fallback.checkins,
      weights: Array.isArray(value?.weights) ? value.weights : fallback.weights,
      goals: Array.isArray(value?.goals) ? value.goals : fallback.goals,
    };
  }
  catch { return fallback; }
};

const NAV = ["Overview", "Exercise library", "Progress", "AI coach", "Insights", "Food tracking", "Gym occupancy", "Workout log", "My plan", "Daily check-in"];
const PROGRESS_RANGES = ["Day", "Week", "Month", "3 Months", "Year", "Overall"];
const GOAL_METRICS = [
  { value: "workouts", label: "Workout sessions", unit: "sessions / week" },
  { value: "activeMinutes", label: "Active minutes", unit: "minutes / week" },
  { value: "checkins", label: "Daily check-ins", unit: "check-ins / week" },
  { value: "sets", label: "Sets completed", unit: "sets / week" },
];
const EXERCISE_CATEGORIES = [
  { name: "Chest", exercises: [["Barbell Bench Press", "Barbell"], ["Incline Bench Press", "Barbell"], ["Decline Bench Press", "Barbell"], ["Dumbbell Bench Press", "Dumbbells"], ["Incline Dumbbell Press", "Dumbbells"], ["Dumbbell Fly", "Dumbbells"], ["Cable Chest Fly", "Cable Machine"], ["Pec Deck Fly", "Machine"], ["Push-Ups", "Bodyweight"], ["Diamond Push-Ups", "Bodyweight"], ["Chest Dips", "Dip Bars"], ["Decline Push-Ups", "Bodyweight"]] },
  { name: "Back", exercises: [["Pull-Ups", "Pull-Up Bar"], ["Chin-Ups", "Pull-Up Bar"], ["Lat Pulldown", "Cable Machine"], ["Seated Cable Row", "Cable Machine"], ["Bent-Over Barbell Row", "Barbell"], ["One-Arm Dumbbell Row", "Dumbbell"], ["T-Bar Row", "T-Bar Machine"], ["Deadlift", "Barbell"], ["Romanian Deadlift", "Barbell"], ["Straight-Arm Pulldown", "Cable Machine"], ["Hyperextensions", "Bench"], ["Inverted Row", "Bodyweight"]] },
  { name: "Shoulders", exercises: [["Shoulder Press", "Dumbbells"], ["Military Press", "Barbell"], ["Arnold Press", "Dumbbells"], ["Lateral Raises", "Dumbbells"], ["Front Raises", "Dumbbells"], ["Rear Delt Fly", "Dumbbells"], ["Face Pulls", "Cable Machine"], ["Upright Rows", "Barbell"], ["Shrugs", "Dumbbells"], ["Reverse Pec Deck", "Machine"]] },
  { name: "Biceps", exercises: [["Barbell Curl", "Barbell"], ["Dumbbell Curl", "Dumbbells"], ["Hammer Curl", "Dumbbells"], ["Concentration Curl", "Dumbbell"], ["Preacher Curl", "Preacher Bench"], ["Cable Bicep Curl", "Cable Machine"], ["Incline Dumbbell Curl", "Dumbbells"], ["Reverse Curl", "Barbell"], ["Spider Curl", "Bench"]] },
  { name: "Triceps", exercises: [["Triceps Pushdown", "Cable Machine"], ["Rope Pushdown", "Cable Machine"], ["Overhead Triceps Extension", "Dumbbell"], ["Skull Crushers", "EZ Bar"], ["Close-Grip Bench Press", "Barbell"], ["Bench Dips", "Bench"], ["Triceps Kickbacks", "Dumbbells"], ["Diamond Push-Ups", "Bodyweight"], ["Single-Arm Cable Extension", "Cable Machine"]] },
  { name: "Legs", exercises: [["Barbell Squats", "Barbell"], ["Goblet Squats", "Dumbbell"], ["Front Squats", "Barbell"], ["Leg Press", "Machine"], ["Leg Extensions", "Machine"], ["Walking Lunges", "Dumbbells"], ["Reverse Lunges", "Bodyweight"], ["Bulgarian Split Squats", "Dumbbells"], ["Hack Squats", "Machine"], ["Step-Ups", "Bench"], ["Wall Sit", "Bodyweight"]] },
  { name: "Hamstrings", exercises: [["Romanian Deadlift", "Barbell"], ["Stiff-Leg Deadlift", "Barbell"], ["Lying Leg Curl", "Machine"], ["Seated Leg Curl", "Machine"], ["Nordic Hamstring Curl", "Bodyweight"], ["Single-Leg Deadlift", "Dumbbell"], ["Good Mornings", "Barbell"]] },
  { name: "Calves", exercises: [["Standing Calf Raises", "Machine"], ["Seated Calf Raises", "Machine"], ["Single-Leg Calf Raises", "Bodyweight"], ["Donkey Calf Raises", "Machine"], ["Leg Press Calf Raises", "Leg Press"], ["Smith Machine Calf Raises", "Smith Machine"]] },
  { name: "Abs & Core", exercises: [["Crunches", "Bodyweight"], ["Reverse Crunches", "Bodyweight"], ["Bicycle Crunches", "Bodyweight"], ["Plank", "Bodyweight"], ["Side Plank", "Bodyweight"], ["Hanging Leg Raises", "Pull-Up Bar"], ["Leg Raises", "Bodyweight"], ["Russian Twists", "Medicine Ball"], ["Mountain Climbers", "Bodyweight"], ["Ab Wheel Rollouts", "Ab Wheel"], ["Cable Crunches", "Cable Machine"], ["Dead Bug", "Bodyweight"]] },
  { name: "Cardio", exercises: [["Treadmill Running", "Treadmill"], ["Walking", "Treadmill / Outdoors"], ["Cycling", "Exercise Bike"], ["Jump Rope", "Skipping Rope"], ["Rowing", "Rowing Machine"], ["Elliptical Training", "Elliptical"], ["Stair Climber", "Stair Machine"], ["High Knees", "Bodyweight"], ["Jumping Jacks", "Bodyweight"], ["Burpees", "Bodyweight"], ["Sprint Intervals", "Outdoors / Track"]] },
  { name: "Full Body", exercises: [["Burpees", "Bodyweight"], ["Kettlebell Swings", "Kettlebell"], ["Thrusters", "Dumbbells"], ["Clean and Press", "Barbell"], ["Battle Ropes", "Battle Rope"], ["Man Makers", "Dumbbells"], ["Bear Crawls", "Bodyweight"], ["Turkish Get-Ups", "Kettlebell"], ["Farmer's Walk", "Dumbbells"], ["Jump Squats", "Bodyweight"]] },
  { name: "Flexibility & Mobility", exercises: [["Standing Hamstring Stretch", "None"], ["Quad Stretch", "None"], ["Shoulder Stretch", "None"], ["Chest Stretch", "None"], ["Hip Flexor Stretch", "None"], ["Cat-Cow Stretch", "Mat"], ["Child's Pose", "Mat"], ["Downward Dog", "Mat"], ["Butterfly Stretch", "Mat"], ["World's Greatest Stretch", "Mat"], ["Torso Rotation", "None"]] },
  { name: "Glutes", exercises: [["Hip Thrust", "Barbell"], ["Glute Bridge", "Bodyweight"], ["Cable Glute Kickback", "Cable Machine"], ["Sumo Squats", "Dumbbell"], ["Donkey Kicks", "Bodyweight"], ["Fire Hydrants", "Bodyweight"], ["Clamshells", "Resistance Band"], ["Glute Kickbacks", "Bodyweight"], ["Bulgarian Split Squats", "Dumbbells"]] },
];
const EXERCISES = EXERCISE_CATEGORIES.flatMap(({ name: area, exercises }) => exercises.map(([name, equipment]) => ({ name, area, equipment })));
const UNIQUE_EXERCISES = [...new Map(EXERCISES.map((item) => [item.name, item.name])).keys()];
const MUSCLE_TERMS = [
  ["Chest", /\b(chest|pecs?|pectoral)\b/i], ["Back", /\b(back|lats?|latissimus)\b/i],
  ["Shoulders", /\b(shoulders?|delts?)\b/i], ["Biceps", /\b(biceps?|bis)\b/i],
  ["Triceps", /\b(triceps?|tris)\b/i], ["Hamstrings", /\b(hamstrings?|hamstring)\b/i],
  ["Calves", /\b(calves|calf)\b/i], ["Abs & Core", /\b(abs?|core|abdominals?)\b/i],
  ["Glutes", /\b(glutes?|butt)\b/i], ["Legs", /\b(legs?|quads?|quadriceps)\b/i],
  ["Cardio", /\b(cardio|conditioning|endurance)\b/i], ["Full Body", /\b(full[ -]?body|whole[ -]?body)\b/i],
  ["Flexibility & Mobility", /\b(flexibility|mobility|stretch(?:ing)?)\b/i],
];
const EQUIPMENT_TERMS = [
  ["Cable Machine", /\b(cables?|pulley)\b/i], ["Dumbbells", /\b(dumbbells?|dbs?)\b/i],
  ["Barbell", /\b(barbells?|ez[ -]?bar)\b/i], ["Kettlebell", /\b(kettlebells?|kbs?)\b/i],
  ["Pull-Up Bar", /\b(pull[ -]?up bar|chin[ -]?up bar)\b/i], ["Resistance Band", /\b(resistance bands?|bands?)\b/i],
  ["Machine", /\b(machine|machines)\b/i], ["Bodyweight", /\b(bodyweight|body weight|no equipment)\b/i],
  ["Bench", /\b(bench|benches)\b/i], ["Mat", /\b(mat|mats)\b/i],
];

const inferMatch = (text, terms) => terms.find(([, pattern]) => pattern.test(text))?.[0] || "";
function equipmentMatches(item, equipment) {
  const gear = item.equipment.toLowerCase();
  if (equipment === "Any equipment") return true;
  if (equipment === "Dumbbells") return gear.includes("dumbbell");
  if (equipment === "Barbell") return gear.includes("barbell");
  if (equipment === "Cable Machine") return gear.includes("cable");
  if (equipment === "Machine") return /machine|leg press|smith machine/i.test(gear);
  if (equipment === "Resistance Band") return gear.includes("resistance band");
  if (equipment === "Bodyweight") return gear === "bodyweight" || gear === "none";
  return gear.includes(equipment.toLowerCase());
}
function fitsMemberEquipment(item, equipment = []) {
  if (!equipment.length) return true;
  const aliases = { bodyweight: "Bodyweight", dumbbells: "Dumbbells", barbell: "Barbell", machines: "Machine", cables: "Cable Machine", resistance_bands: "Resistance Band", kettlebell: "Kettlebell" };
  return equipment.some((value) => aliases[value] && equipmentMatches(item, aliases[value]));
}
const summarizeWorkoutBucket = (label, workouts) => ({
  label,
  count: workouts.length,
  calories: workouts.reduce((sum, item) => sum + Number(item.calories || 0), 0),
  minutes: workouts.reduce((sum, item) => sum + Number(item.durationMin || 0), 0),
});

function planFor() {
  return [
    { day: "Monday", title: "Full body A", detail: "Squat · push · row · core", type: "Strength" },
    { day: "Tuesday", title: "Move & recover", detail: "Easy walk or mobility, at a comfortable pace", type: "Recovery" },
    { day: "Wednesday", title: "Full body B", detail: "Hip hinge · shoulder press · pulldown · core", type: "Strength" },
    { day: "Thursday", title: "Rest day", detail: "Rest or gentle movement", type: "Rest" },
    { day: "Friday", title: "Full body C", detail: "Lunge · chest press · row · carry", type: "Strength" },
    { day: "Saturday", title: "Choose your movement", detail: "A class, sport, cycle or relaxed walk", type: "Flexible" },
    { day: "Sunday", title: "Rest & reset", detail: "Take a rest day and plan the week ahead", type: "Rest" },
  ];
}

export default function Dashboard({ user, profile, targets, onEdit }) {
  const firstName = (user?.full_name || "Member").split(" ")[0];
  const storageKey = `fitgenai_member_${user?.id || user?.email || "member"}`;
  const [section, setSectionState] = useState("Overview");
  const [previousSection, setPreviousSection] = useState("Overview");
  const setSection = (nextSection) => {
    if (nextSection !== section) {
      setPreviousSection(section);
      setSectionState(nextSection);
    }
  };
  const goBack = () => {
    setSectionState(previousSection || "Overview");
    setPreviousSection("Overview");
  };
  const [records, setRecords] = useState(() => safeRead(storageKey, { workouts: [], meals: [], checkins: [], weights: [], goals: [] }));
  const [progressRange, setProgressRange] = useState("Week");
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All categories");
  const [workout, setWorkout] = useState({ exercise: EXERCISES[0].name, sets: 3, reps: 10, load: "", durationMin: "", calories: "" });
  const [meal, setMeal] = useState({ name: "", calories: "", protein: "" });
  const [weight, setWeight] = useState("");
  const [checkin, setCheckin] = useState({ energy: "Good", sleep: "7", time: "30", soreness: "None" });
  const [chatInput, setChatInput] = useState("");
  const [chat, setChat] = useState([{ from: "coach", text: "Tell me a muscle group and equipment—like “back with dumbbells”—and I’ll find matching exercises from the FitGen library." }]);
  const [coachMuscle, setCoachMuscle] = useState("");
  const [coachEquipment, setCoachEquipment] = useState("Use my profile");
  const [coachSuggestions, setCoachSuggestions] = useState([]);
  const [coachNotice, setCoachNotice] = useState("");
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [newGoal, setNewGoal] = useState({ metric: "workouts", target: 3 });
  const [occupancy, setOccupancy] = useState(null);
  const [occupancyLoading, setOccupancyLoading] = useState(true);
  const [occupancyBusy, setOccupancyBusy] = useState(false);
  const [occupancyError, setOccupancyError] = useState("");
  const [, setOccupancyTick] = useState(0);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch { /* tracking still works for this visit */ }
  }, [records, storageKey]);

  useEffect(() => {
    if (section !== "Gym occupancy") return undefined;
    let active = true;
    const refresh = async () => {
      try {
        const snapshot = await api.getOccupancy();
        if (active) { setOccupancy(snapshot); setOccupancyError(""); }
      } catch (error) {
        if (active) setOccupancyError(error.message || "Could not load the live check-in count.");
      } finally {
        if (active) setOccupancyLoading(false);
      }
    };
    refresh();
    const timer = window.setInterval(() => { refresh(); setOccupancyTick((value) => value + 1); }, 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, [section]);

  const todayMeals = records.meals.filter((item) => item.date === today());
  const todayCalories = todayMeals.reduce((sum, item) => sum + Number(item.calories || 0), 0);
  const todayProtein = todayMeals.reduce((sum, item) => sum + Number(item.protein || 0), 0);
  const todayCheckin = records.checkins.find((item) => item.date === today());
  const weekWorkouts = records.workouts.filter((item) => Date.now() - new Date(`${item.date}T00:00:00`).getTime() < 7 * 86400000).length;
  const monthKey = today().slice(0, 7);
  const allRecordDates = [...records.workouts, ...records.weights, ...records.checkins].map((item) => item.date).filter(Boolean).sort();
  const rangeStart = (() => {
    const date = new Date();
    if (progressRange === "Day") return localDateKey(date);
    if (progressRange === "Week") date.setDate(date.getDate() - 6);
    if (progressRange === "Month") date.setDate(1);
    if (progressRange === "3 Months") date.setMonth(date.getMonth() - 2, 1);
    if (progressRange === "Year") date.setFullYear(date.getFullYear() - 1);
    if (progressRange === "Overall") return allRecordDates[0] || localDateKey(date);
    return localDateKey(date);
  })();
  const isInProgressRange = (date) => Boolean(date && date >= rangeStart && date <= today());
  const rangeWorkouts = records.workouts.filter((item) => isInProgressRange(item.date));
  const rangeWeights = records.weights.filter((item) => isInProgressRange(item.date)).sort((a, b) => a.date.localeCompare(b.date));
  const rangeSets = rangeWorkouts.reduce((sum, item) => sum + Number(item.sets || 0), 0);
  const rangeActiveMinutes = rangeWorkouts.reduce((sum, item) => sum + Number(item.durationMin || 0), 0);
  const rangeCalories = rangeWorkouts.reduce((sum, item) => sum + Number(item.calories || 0), 0);
  const weekStartDate = new Date();
  weekStartDate.setDate(weekStartDate.getDate() - ((weekStartDate.getDay() + 6) % 7));
  const weekStartKey = localDateKey(weekStartDate);
  const currentWeekWorkouts = records.workouts.filter((item) => item.date >= weekStartKey && item.date <= today());
  const currentWeekCheckins = records.checkins.filter((item) => item.date >= weekStartKey && item.date <= today());
  const currentWeekGoalValues = {
    workouts: currentWeekWorkouts.length,
    activeMinutes: currentWeekWorkouts.reduce((sum, item) => sum + Number(item.durationMin || 0), 0),
    checkins: currentWeekCheckins.length,
    sets: currentWeekWorkouts.reduce((sum, item) => sum + Number(item.sets || 0), 0),
  };
  const getGoalProgress = (goal) => {
    const current = currentWeekGoalValues[goal.metric] || 0;
    const percent = goal.target > 0 ? Math.min(100, Math.round(current / goal.target * 100)) : 0;
    return { current, percent };
  };
  const progressScore = records.goals.length
    ? Math.round(records.goals.reduce((sum, goal) => sum + getGoalProgress(goal).percent, 0) / records.goals.length)
    : null;
  const occupancyMinutesLeft = occupancy?.auto_checkout_at
    ? Math.max(0, Math.ceil((new Date(occupancy.auto_checkout_at).getTime() - Date.now()) / 60000))
    : 0;
  const occupancyTimeLeft = occupancyMinutesLeft > 0
    ? `${Math.floor(occupancyMinutesLeft / 60)}h ${occupancyMinutesLeft % 60}m`
    : "Less than 1 minute";
  const calendarStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay();
  const calendarDays = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const loggedDates = new Set(records.workouts.map((item) => item.date));
  const weightHistory = rangeWeights;
  const weightValues = weightHistory.map((item) => Number(item.value)).filter(Number.isFinite);
  const currentWeight = weightHistory.at(-1);
  const previousWeight = weightHistory.at(-2);
  const weightDelta = currentWeight && previousWeight ? Number(currentWeight.value) - Number(previousWeight.value) : null;
  const weightMin = weightValues.length ? Math.min(...weightValues) : 0;
  const weightSpan = weightValues.length ? Math.max(2, Math.max(...weightValues) - weightMin) : 2;
  const weightPointCoords = weightValues.map((value, index) => `${weightValues.length < 2 ? 300 : index * 600 / (weightValues.length - 1)},${166 - ((value - (weightMin - weightSpan * 0.1)) / (weightSpan * 1.2)) * 132}`);
  const weeklyActivity = (() => {
    if (progressRange === "Day") return [summarizeWorkoutBucket("Today", rangeWorkouts)];
    if (progressRange === "Week") return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(); date.setDate(date.getDate() - (6 - index)); const key = localDateKey(date);
      return summarizeWorkoutBucket(date.toLocaleDateString("en", { weekday: "narrow" }), rangeWorkouts.filter((item) => item.date === key));
    });
    if (progressRange === "Month") return Array.from({ length: Math.ceil(new Date().getDate() / 7) }, (_, index) => {
      const from = `${monthKey}-${String(index * 7 + 1).padStart(2, "0")}`;
      const to = `${monthKey}-${String(Math.min((index + 1) * 7, new Date().getDate())).padStart(2, "0")}`;
      return summarizeWorkoutBucket(`W${index + 1}`, rangeWorkouts.filter((item) => item.date >= from && item.date <= to));
    });
    if (progressRange === "3 Months" || progressRange === "Year") {
      const count = progressRange === "Year" ? 12 : 3;
      return Array.from({ length: count }, (_, index) => {
        const date = new Date(); date.setDate(1); date.setMonth(date.getMonth() - (count - index - 1));
        const key = localDateKey(date).slice(0, 7);
        return summarizeWorkoutBucket(date.toLocaleDateString("en", { month: "short" }), rangeWorkouts.filter((item) => item.date?.startsWith(key)));
      });
    }
    const firstYear = allRecordDates.length ? Math.max(Number(allRecordDates[0].slice(0, 4)), new Date().getFullYear() - 5) : new Date().getFullYear();
    return Array.from({ length: new Date().getFullYear() - firstYear + 1 }, (_, index) => {
      const year = firstYear + index;
      return summarizeWorkoutBucket(String(year).slice(-2), rangeWorkouts.filter((item) => item.date?.startsWith(String(year))));
    });
  })();
  const sparkline = (data, field = "count") => {
    const max = Math.max(1, ...data.map((item) => item[field]));
    return data.map((item, index) => `${index * 16},${26 - item[field] / max * 21}`).join(" ");
  };
  const areas = ["All categories", ...EXERCISE_CATEGORIES.map((item) => item.name)];
  const filteredExercises = useMemo(() => EXERCISES.filter((item) => (area === "All categories" || item.area === area) && `${item.name} ${item.area} ${item.equipment}`.toLowerCase().includes(query.toLowerCase())), [area, query]);
  const plan = planFor(profile);

  const addWorkout = (event) => {
    event.preventDefault();
    setRecords((current) => ({ ...current, workouts: [{ ...workout, sets: Number(workout.sets), reps: Number(workout.reps), load: Number(workout.load || 0), durationMin: Number(workout.durationMin || 0), calories: Number(workout.calories || 0), date: today(), id: Date.now() }, ...current.workouts] }));
  };
  const addGoal = (event) => {
    event.preventDefault();
    const metric = GOAL_METRICS.find((item) => item.value === newGoal.metric);
    const target = Number(newGoal.target);
    if (!metric || !Number.isFinite(target) || target < 1) return;
    setRecords((current) => ({ ...current, goals: [...current.goals, { id: Date.now(), metric: metric.value, target }] }));
    setNewGoal({ metric: "workouts", target: 3 });
    setShowGoalForm(false);
  };
  const updateOccupancy = async () => {
    setOccupancyBusy(true);
    setOccupancyError("");
    try {
      const snapshot = occupancy?.is_checked_in ? await api.checkOutOfGym() : await api.checkInToGym();
      setOccupancy(snapshot);
    } catch (error) {
      setOccupancyError(error.message || "Could not update your gym check-in.");
    } finally {
      setOccupancyBusy(false);
    }
  };
  const refreshOccupancy = async () => {
    setOccupancyLoading(true);
    setOccupancyError("");
    try { setOccupancy(await api.getOccupancy()); }
    catch (error) { setOccupancyError(error.message || "Could not load the live check-in count."); }
    finally { setOccupancyLoading(false); }
  };
  const addMeal = (event) => {
    event.preventDefault();
    if (!meal.name.trim()) return;
    setRecords((current) => ({ ...current, meals: [{ ...meal, calories: Number(meal.calories || 0), protein: Number(meal.protein || 0), date: today(), id: Date.now() }, ...current.meals] }));
    setMeal({ name: "", calories: "", protein: "" });
  };
  const addWeight = (event) => {
    event.preventDefault();
    if (!weight) return;
    setRecords((current) => ({ ...current, weights: [{ value: Number(weight), date: today(), id: Date.now() }, ...current.weights] }));
    setWeight("");
  };
  const saveCheckin = (event) => {
    event.preventDefault();
    setRecords((current) => ({ ...current, checkins: [{ ...checkin, date: today() }, ...current.checkins.filter((item) => item.date !== today())] }));
  };
  const askCoach = (event) => {
    event.preventDefault();
    const typedMessage = chatInput.trim();
    const message = typedMessage || (coachMuscle || coachEquipment !== "Use my profile"
      ? `Suggest ${coachMuscle ? `${coachMuscle} ` : ""}exercises using ${coachEquipment}.`
      : "");
    if (!message) {
      setCoachNotice("Choose a muscle group, select equipment, or describe what you want to train.");
      return;
    }
    const hasPainConcern = /\b(pain|injur(?:y|ies)|hurt|hurting)\b/i.test(message);
    const muscle = coachMuscle || inferMatch(message, MUSCLE_TERMS);
    const mentionedEquipment = inferMatch(message, EQUIPMENT_TERMS);
    const chosenEquipment = coachEquipment === "Use my profile" ? (mentionedEquipment || "Use my profile") : coachEquipment;
    let suggestions = [];
    let text;
    let notice = "";

    if (hasPainConcern) {
      text = "I can’t recommend exercises around pain or an injury. Please stop any movement that hurts and ask a qualified health professional or FitGen coach for personal guidance.";
      notice = "No exercise suggestions shown for pain or injury concerns.";
    } else if (!muscle && chosenEquipment === "Use my profile") {
      text = "Tell me which area you want to train—such as chest, back, shoulders, legs, glutes, core, cardio or mobility—and I’ll match exercises from the library to your equipment.";
    } else {
      const categoryExercises = EXERCISES.filter((item) => !muscle || item.area === muscle);
      const matchesEquipment = chosenEquipment === "Use my profile"
        ? categoryExercises.filter((item) => fitsMemberEquipment(item, profile?.equipment || []))
        : categoryExercises.filter((item) => equipmentMatches(item, chosenEquipment));
      const unique = [...new Map(matchesEquipment.map((item) => [item.name, item])).values()];
      suggestions = unique.slice(0, 5);
      if (suggestions.length) {
        const focus = muscle ? `${muscle.toLowerCase()}` : "your selected equipment";
        const gear = chosenEquipment === "Use my profile" ? "the equipment in your profile" : chosenEquipment.toLowerCase();
        text = `I found ${suggestions.length} ${focus} option${suggestions.length === 1 ? "" : "s"} using ${gear}. Check the equipment and choose a movement that feels comfortable.`;
        notice = muscle ? `${muscle.toUpperCase()} · ${chosenEquipment === "Use my profile" ? "PROFILE EQUIPMENT" : chosenEquipment.toUpperCase()}` : `ALL AREAS · ${chosenEquipment.toUpperCase()}`;
      } else if (chosenEquipment === "Use my profile" && profile?.equipment?.length) {
        text = `I couldn’t find a ${muscle ? `${muscle.toLowerCase()} ` : ""}match for the equipment listed in your profile. Try “Any equipment” or choose the equipment you have available.`;
        notice = "No exact match for the current equipment selection.";
      } else {
        text = `I couldn’t find a ${muscle ? `${muscle.toLowerCase()} ` : ""}exercise match for ${chosenEquipment.toLowerCase()}. Try another equipment option or “Any equipment.”`;
        notice = "No exact match. Change the equipment filter to see alternatives.";
      }
    }
    setCoachSuggestions(suggestions);
    setCoachNotice(notice);
    setChat((current) => [...current, { from: "you", text: message }, { from: "coach", text }]);
    setChatInput("");
  };

  const metric = (label, value, hint) => <article className="member-stat" key={label}><span>{label}</span><strong>{value}</strong><small>{hint}</small></article>;
  const title = (eyebrow, heading, copy) => <div className="member-heading"><p className="member-eyebrow">{eyebrow}</p><h1>{heading}</h1>{copy && <p>{copy}</p>}</div>;

  return (
    <div className="member-shell">
      <aside className="member-sidebar">
        <div className="member-brand"><span className="member-brand-mark">✳</span><span>fitgenai<span className="member-dot">.</span><small>MEMBER CLUB</small></span></div>
        <p className="member-nav-label">YOUR SPACE</p>
        <nav className="member-nav" aria-label="Member dashboard">
          {NAV.map((item, index) => <button key={item} type="button" className={section === item ? "is-active" : ""} onClick={() => setSection(item)}><span className="member-nav-icon">{["⌂", "▦", "◷", "✳", "⌁", "◉", "●", "＋", "▤", "✓"][index]}</span>{item}</button>)}
        </nav>
        <div className="member-sidebar-foot"><span className="member-avatar">{firstName.slice(0, 1).toUpperCase()}</span><span className="member-account"><strong>{user?.full_name || "FitGen member"}</strong><small>Member account</small></span><button className="member-logout" type="button" onClick={onEdit} aria-label="Edit profile" title="Edit profile">⚙</button></div>
      </aside>

      <main className="member-main">
        <header className="member-topbar"><div className="member-topbar-identity">{section !== "Overview" && <button type="button" className="member-back-button" onClick={goBack} aria-label={`Go back to ${previousSection}`} title={`Go back to ${previousSection}`}>← <span>BACK</span></button>}<span className="member-topbar-label"><span className="member-live-dot" /> FITGENAI TRAINING CLUB <span className="member-top-sep">/</span> MEMBER DASHBOARD</span></div><div className="member-top-actions"><button type="button" className="member-profile-button" onClick={onEdit}>Edit profile</button><span className="member-top-avatar">{firstName.slice(0, 1).toUpperCase()}</span></div></header>
        <div className="member-content">
          {section === "Overview" && <>
            <div className="member-welcome">{title("MEMBER OVERVIEW", `Welcome back, ${firstName}.`, "Small consistent steps add up. Here’s your FitGen snapshot for today.")}<button className="member-primary" type="button" onClick={() => setSection("Workout log")}>＋ LOG A WORKOUT</button></div>
            <div className="member-stat-grid">{metric("TODAY’S CALORIE GUIDE", `${Number(targets?.calories || 0).toLocaleString()}`, "kcal · general estimate")}{metric("PROTEIN GUIDE", `${targets?.protein_g || 0} g`, "daily estimate")}{metric("WORKOUTS THIS WEEK", weekWorkouts, "from your logged sessions")}{metric("TODAY’S CHECK-IN", todayCheckin ? "Done" : "Not yet", todayCheckin ? `${todayCheckin.energy} energy` : "Take a quick check-in")}</div>
            <div className="member-overview-grid"><section className="member-panel member-plan-preview"><div className="member-panel-head"><div><span className="member-eyebrow">YOUR PERSONAL STARTER PLAN</span><h2>{profile?.goal === "muscle_gain" ? "Build strength with a steady routine" : profile?.goal === "fat_loss" ? "Build fitness at your own pace" : "A balanced week of movement"}</h2></div><button type="button" className="member-text-link" onClick={() => setSection("My plan")}>VIEW WEEK ↗</button></div><div className="member-plan-today"><span className="member-plan-date">TODAY · {new Date().toLocaleDateString("en-IN", { weekday: "long" }).toUpperCase()}</span><strong>{plan[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1].title}</strong><p>{plan[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1].detail}</p><span className="member-tag">{plan[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1].type}</span></div><div className="member-plan-note">Starter guidance based on your goal and experience. Adjust it with your trainer, and rest whenever you need to.</div></section>
              <section className="member-panel"><div className="member-panel-head"><div><span className="member-eyebrow">TODAY AT A GLANCE</span><h2>Your daily check-in</h2></div><button type="button" className="member-text-link" onClick={() => setSection("Daily check-in")}>CHECK IN ↗</button></div>{todayCheckin ? <div className="member-checkin-summary"><span className="member-checkin-check">✓</span><div><strong>You checked in today</strong><p>{todayCheckin.energy} energy · {todayCheckin.sleep}h sleep · {todayCheckin.time} min available</p></div></div> : <p className="member-muted">A quick check-in can help you choose a manageable session today.</p>}<div className="member-mini-stats"><div><small>MEALS LOGGED</small><strong>{todayMeals.length}</strong></div><div><small>CALORIES LOGGED</small><strong>{todayCalories.toLocaleString()}</strong></div><div><small>PROTEIN LOGGED</small><strong>{todayProtein} g</strong></div></div></section></div>
            <div className="member-quick-grid">{[["EXERCISE LIBRARY", "Browse exercises by body area and equipment", "Exercise library", "↗"], ["PROGRESS", `${records.workouts.length} workout${records.workouts.length === 1 ? "" : "s"} recorded`, "Progress", "↗"], ["FOOD TRACKING", "Add a meal or snack for today", "Food tracking", "↗"], ["FITGENAI COACH", "Get general training guidance", "AI coach", "↗"]].map(([label, text, tab, arrow]) => <button type="button" className="member-quick-card" key={tab} onClick={() => setSection(tab)}><span className="member-eyebrow">{label}</span><span>{text}</span><strong>{arrow}</strong></button>)}</div>
            <section className="member-panel member-profile-panel"><div className="member-panel-head"><div><span className="member-eyebrow">YOUR PROFILE</span><h2>Plan settings</h2></div><button type="button" className="member-text-link" onClick={onEdit}>EDIT PROFILE ↗</button></div><div className="member-profile-tags"><span>{cap(profile?.goal?.replace("_", " "))}</span><span>{labelOf(EXPERIENCE, profile?.experience)}</span><span>{labelOf(ACTIVITY, profile?.activity_level)}</span><span>{labelOf(DIETS, profile?.diet_type)}</span></div><p className="member-muted">Equipment: {list(profile?.equipment)} · Injuries noted: {list(profile?.injuries)}</p></section>
          </>}

          {section === "Exercise library" && <>{title("MOVE WITH CONFIDENCE", "Exercise library", "Browse 13 exercise categories, see the equipment needed, and add a movement to your workout log.")}<div className="member-toolbar"><input className="member-input member-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search exercises or equipment" aria-label="Search exercises or equipment"/><select className="member-input" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Filter by category">{areas.map((item) => <option key={item}>{item}</option>)}</select><span className="member-exercise-count">{filteredExercises.length} EXERCISES</span></div><div className="member-exercise-grid">{filteredExercises.map((item, index) => <article className="member-panel member-exercise" key={`${item.area}-${item.name}-${index}`}><span className="member-exercise-symbol">✳</span><span className="member-tag">{item.area}</span><h2>{item.name}</h2><p className="member-exercise-equipment"><small>EQUIPMENT</small><strong>{item.equipment}</strong></p><button type="button" className="member-secondary" onClick={() => { setWorkout({ ...workout, exercise: item.name, sets: 3, reps: 10 }); setSection("Workout log"); }}>ADD TO WORKOUT ↗</button></article>)}</div>{filteredExercises.length === 0 && <div className="member-panel member-empty">No exercises match. Try a different search.</div>}</>}

          {section === "Progress" && <>
            <div className="progress-title-row">{title(`YOUR ACTIVITY · ${progressRange.toUpperCase()}`, "Progress tracker", "A clear view of the habits you’ve logged. Your charts update as you record workouts and check-ins.")}<div className="progress-range-wrap" role="group" aria-label="Filter progress by time range">{PROGRESS_RANGES.map((range) => <button key={range} type="button" className={progressRange === range ? "is-selected" : ""} aria-pressed={progressRange === range} onClick={() => setProgressRange(range)}>{range}</button>)}</div></div>
            <div className="progress-stat-grid">
              {[
                ["Workouts completed", rangeWorkouts.length, progressRange.toUpperCase(), "↗", "count"],
                ["Calories burned", rangeCalories ? rangeCalories.toLocaleString() : "—", rangeCalories ? "LOGGED FROM DEVICE" : "OPTIONAL DEVICE ENTRY", "🔥", "calories"],
                ["Active minutes", rangeActiveMinutes ? `${rangeActiveMinutes} min` : "—", rangeActiveMinutes ? "FROM EXERCISE LOGS" : "OPTIONAL EXERCISE DURATION", "◷", "minutes"],
                ["Progress score", progressScore === null ? "—" : `${progressScore}%`, progressScore === null ? "ADD A WEEKLY GOAL" : "WEEKLY GOAL COMPLETION", "★", "score"],
              ].map(([label, value, caption, icon, trend]) => <article className={`progress-stat ${trend === "score" ? "is-score" : ""}`} key={label}><div className="progress-stat-top"><span>{label}</span><span className="progress-stat-icon">{icon}</span></div><div className="progress-stat-value-row"><strong>{value}</strong>{trend === "score" && <span className="progress-score-ring" style={{ "--score": `${progressScore || 0}%` }} aria-label={progressScore === null ? "No goal score yet" : `${progressScore}% goal completion`}/>}</div><div className="progress-stat-bottom"><small>{caption}</small>{trend !== "score" && <svg viewBox="0 0 96 30" aria-hidden="true"><polyline points={sparkline(weeklyActivity, trend)} /></svg>}</div></article>)}
            </div>
            <div className="progress-chart-grid">
              <section className="progress-card progress-weight-card">
                <div className="progress-card-head"><div><span className="member-eyebrow">OPTIONAL BODY METRIC</span><h2>Weight progress</h2></div><button type="button" className="member-text-link" onClick={() => setSection("Progress")}>KG · YOUR ENTRIES</button></div>
                {currentWeight ? <><div className="progress-weight-current"><strong>{currentWeight.value} <small>kg</small></strong><span>{weightDelta === null ? "First entry in this range" : `${weightDelta > 0 ? "+" : ""}${weightDelta.toFixed(1)} kg since previous entry`}</span></div><div className="progress-weight-chart"><svg viewBox="0 0 600 190" preserveAspectRatio="none" role="img" aria-label="Chart of your recorded weight entries"><defs><linearGradient id="weightFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#d9f52d" stopOpacity=".28"/><stop offset="100%" stopColor="#d9f52d" stopOpacity="0"/></linearGradient></defs><path className="progress-chart-gridline" d="M0 25H600 M0 72H600 M0 119H600 M0 166H600"/><polygon className="progress-weight-area" points={`0,190 ${weightPointCoords.join(" ")} 600,190`}/><polyline className="progress-weight-line" points={weightPointCoords.join(" ")}/>{weightValues.map((_,index) => <circle className="progress-weight-point" key={`${weightHistory[index].id}-${index}`} cx={weightValues.length < 2 ? 300 : index * 600 / (weightValues.length - 1)} cy={Number(weightPointCoords[index].split(",")[1])} r="4"/>)}</svg></div><div className="progress-chart-dates"><span>{weightHistory[0].date}</span><span>{currentWeight.date}</span></div></> : <div className="progress-chart-empty"><div className="progress-empty-glyph">↗</div><strong>No weight entries in this range</strong><p>Weight tracking is optional. Add an entry if you want to see your own trend here.</p></div>}
                <form className="progress-add-weight" onSubmit={addWeight}><input className="member-input" type="number" min="1" max="500" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="Weight in kg" aria-label="Weight in kilograms"/><button className="member-primary member-small-primary" type="submit">＋ ADD ENTRY</button></form>
              </section>
              <section className="progress-card progress-calendar-card"><div className="progress-card-head"><div><span className="member-eyebrow">CURRENT MONTH · ALL LOGS</span><h2>Workout calendar</h2></div><span className="progress-month-label">{new Date().toLocaleDateString("en", { month: "short", year: "numeric" })}</span></div><div className="progress-calendar-grid">{["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span className="progress-calendar-weekday" key={`${day}-${index}`}>{day}</span>)}{Array.from({ length: calendarStart }, (_, index) => <span className="progress-calendar-blank" key={`blank-${index}`} />)}{Array.from({ length: calendarDays }, (_, index) => { const day = index + 1; const dateKey = `${monthKey}-${String(day).padStart(2, "0")}`; return <span key={day} className={`progress-calendar-day ${loggedDates.has(dateKey) ? "is-trained" : ""} ${dateKey === today() ? "is-today" : ""}`} title={loggedDates.has(dateKey) ? `${dateKey}: workout logged` : dateKey}>{day}</span>; })}</div><div className="progress-calendar-legend"><span><i className="is-trained"/> Workout logged</span><span><i/> No workout logged</span></div><button type="button" className="member-text-link" onClick={() => setSection("Workout log")}>LOG A SESSION ↗</button></section>
            </div>
            <div className="progress-lower-grid">
              <section className="progress-card progress-recent-card"><div className="progress-card-head"><div><span className="member-eyebrow">{progressRange.toUpperCase()} · TRAINING HISTORY</span><h2>Recent workouts</h2></div><button className="member-text-link" type="button" onClick={() => setSection("Workout log")}>LOG WORKOUT ↗</button></div>{rangeWorkouts.length ? <div className="progress-workout-list">{rangeWorkouts.slice(0, 5).map((item) => <article className="progress-workout-row" key={item.id}><span className="progress-workout-icon">✳</span><span className="progress-workout-name"><strong>{item.exercise}</strong><small>{item.date} · {item.load ? `${item.load} kg` : "Bodyweight"}</small></span><span className="progress-workout-detail">{item.sets} sets × {item.reps} reps</span></article>)}</div> : <div className="progress-compact-empty"><span>◷</span><p>No workouts logged in this range yet.</p><button className="member-secondary" type="button" onClick={() => setSection("Workout log")}>LOG YOUR FIRST WORKOUT</button></div>}</section>
              <section className="progress-card progress-consistency-card"><div className="progress-card-head"><div><span className="member-eyebrow">ACTIVITY BY PERIOD</span><h2>{progressRange} activity</h2></div><span className="progress-month-label">{rangeWorkouts.length} SESSIONS</span></div><div className={`progress-week-bars ${weeklyActivity.length === 1 ? "is-single" : ""}`}>{weeklyActivity.map((item, index) => <div className="progress-week-day" key={`${item.label}-${index}`}><div className="progress-week-bar-wrap"><span className={item.count ? "has-activity" : ""} style={{ height: `${Math.max(item.count ? 24 : 7, Math.min(100, item.count * 34))}%` }} title={`${item.count} workout${item.count === 1 ? "" : "s"}`}/></div><small>{item.label}</small></div>)}</div><div className="progress-activity-total"><strong>{rangeWorkouts.length}</strong><span>workout{rangeWorkouts.length === 1 ? "" : "s"} in selected range</span></div><p className="progress-soft-note">Build a routine that feels right for you. Rest days count too.</p></section>
            </div>
            <section className="progress-card progress-goals-panel"><div className="progress-card-head"><div><span className="member-eyebrow">YOUR WEEKLY TARGETS</span><h2>Goals progress</h2></div><button type="button" className="member-primary member-small-primary" onClick={() => setShowGoalForm((shown) => !shown)}>{showGoalForm ? "CANCEL" : "＋ ADD NEW GOAL"}</button></div><p className="progress-goals-copy">Choose activity goals that feel manageable for you. Progress updates from your workout and check-in logs each week.</p>{showGoalForm && <form className="progress-goal-form" onSubmit={addGoal}><label>Goal type<select className="member-input" value={newGoal.metric} onChange={(e) => setNewGoal({ ...newGoal, metric: e.target.value })}>{GOAL_METRICS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label><label>Weekly target<input className="member-input" type="number" min="1" max="1000" value={newGoal.target} onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })} required/></label><span className="progress-goal-unit">{GOAL_METRICS.find((item) => item.value === newGoal.metric)?.unit}</span><button type="submit" className="member-primary">SAVE GOAL</button></form>}{records.goals.length ? <div className="progress-goal-grid">{records.goals.map((goal) => { const metric = GOAL_METRICS.find((item) => item.value === goal.metric); const current = getGoalProgress(goal); return <article className="progress-goal-card" key={goal.id}><div className="progress-goal-card-head"><span>{metric?.label || "Activity goal"}</span><button type="button" aria-label={`Remove ${metric?.label || "goal"}`} title="Remove goal" onClick={() => setRecords((existing) => ({ ...existing, goals: existing.goals.filter((item) => item.id !== goal.id) }))}>×</button></div><small>WEEKLY TARGET · {goal.target} {metric?.unit.split(" / ")[0]}</small><div className="progress-goal-bar"><span style={{ width: `${current.percent}%` }}/></div><div className="progress-goal-values"><span>{current.current} / {goal.target}</span><strong>{current.percent}%</strong></div></article>; })}<button type="button" className="progress-add-goal-tile" onClick={() => setShowGoalForm(true)}><strong>＋</strong><span>ADD A GOAL</span></button></div> : !showGoalForm && <div className="progress-goals-empty"><span>＋</span><p>Add a weekly activity goal to see your progress score and completion here.</p></div>}</section>
            <p className="member-safety-note">Progress data comes from your entries in this browser. Body measurements are optional and are not a measure of your health or worth.</p>
          </>}

          {section === "AI coach" && <>
            {title("FITGENAI COACH", "Find exercises for your goal", "Choose a muscle group and equipment, or describe what you want to train. Suggestions come from your FitGen exercise library.")}
            <div className="member-panel member-chat-panel">
              <div className="member-chat-label"><span className="member-live-dot"/> SMART COACH PREVIEW · LIBRARY-BASED MATCHING</div>
              <div className="coach-filters">
                <label>Muscle group<select className="member-input" value={coachMuscle} onChange={(e) => setCoachMuscle(e.target.value)}><option value="">Choose a muscle (or use your message)</option>{EXERCISE_CATEGORIES.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
                <label>Equipment<select className="member-input" value={coachEquipment} onChange={(e) => setCoachEquipment(e.target.value)}><option>Use my profile</option><option>Any equipment</option>{["Bodyweight", "Dumbbells", "Barbell", "Cable Machine", "Machine", "Kettlebell", "Pull-Up Bar", "Resistance Band", "Bench", "Mat"].map((item) => <option key={item}>{item}</option>)}</select></label>
              </div>
              <div className="member-chat-messages" aria-live="polite">{chat.map((item, index) => <div className={`member-chat-bubble ${item.from === "you" ? "is-you" : ""}`} key={`${item.from}-${index}`}><small>{item.from === "you" ? "YOU" : "FITGEN COACH"}</small><p>{item.text}</p></div>)}</div>
              <form className="member-chat-form" onSubmit={askCoach}><input className="member-input" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="e.g. suggest back exercises with dumbbells" aria-label="Describe a muscle group or equipment"/><button className="member-primary" type="submit">GET SUGGESTIONS ↗</button></form>
              {coachNotice && <div className="coach-result-label">{coachNotice}</div>}
              {coachSuggestions.length > 0 && <div className="coach-suggestion-grid">{coachSuggestions.map((item) => <article className="coach-suggestion" key={`${item.area}-${item.name}`}><span className="member-tag">{item.area}</span><h3>{item.name}</h3><p><small>EQUIPMENT</small><strong>{item.equipment}</strong></p><button className="member-secondary" type="button" onClick={() => { setWorkout({ ...workout, exercise: item.name, sets: 3, reps: 10 }); setSection("Workout log"); }}>ADD TO WORKOUT</button></article>)}</div>}
              <p className="member-safety-note">These are library matches, not medical or form advice. The coach preview does not connect to a generative AI service yet. If you have an injury or pain, ask a qualified professional before exercising.</p>
            </div>
          </>}

          {section === "Insights" && <>{title("PATTERNS FROM YOUR LOGS", "Your insights", "A simple reflection based on what you’ve chosen to record.")}<div className="member-insight-grid"><article className="member-panel member-insight"><span className="member-insight-mark">↗</span><span className="member-eyebrow">TRAINING RHYTHM</span><h2>{weekWorkouts ? `${weekWorkouts} session${weekWorkouts === 1 ? "" : "s"} logged this week` : "Start with one session"}</h2><p>{weekWorkouts ? "Keep choosing a pace you can recover from. Rest is part of training." : "Log your first workout when you’re ready and your weekly activity will appear here."}</p></article><article className="member-panel member-insight"><span className="member-insight-mark">✓</span><span className="member-eyebrow">DAILY CHECK-IN</span><h2>{todayCheckin ? `Today: ${todayCheckin.energy.toLowerCase()} energy` : "Check in with yourself"}</h2><p>{todayCheckin ? `You noted ${todayCheckin.sleep} hours of sleep and ${todayCheckin.time} minutes available.` : "Your energy, sleep and available time can help you choose an appropriate session."}</p></article><article className="member-panel member-insight"><span className="member-insight-mark">◉</span><span className="member-eyebrow">FOOD LOG</span><h2>{todayMeals.length ? `${todayMeals.length} item${todayMeals.length === 1 ? "" : "s"} recorded today` : "Food notes, without judgement"}</h2><p>{todayMeals.length ? `${todayCalories.toLocaleString()} kcal and ${todayProtein} g protein entered. These are estimates.` : "You can keep a private meal log if it helps you notice your routine."}</p></article></div><div className="member-note-banner">Insights are based only on entries saved in this browser. They are not health assessments or medical advice.</div></>}

          {section === "Food tracking" && <>{title("FOOD JOURNAL", "Food tracking", "Log meals and snacks if it helps you. Nutrition numbers are estimates and food choices are personal.")}<div className="member-stat-grid">{metric("TODAY’S CALORIE GUIDE", `${Number(targets?.calories || 0).toLocaleString()}`, "kcal · estimated")}{metric("CALORIES LOGGED", todayCalories.toLocaleString(), "from entries below")}{metric("PROTEIN LOGGED", `${todayProtein} g`, "from entries below")}{metric("MEALS TODAY", todayMeals.length, "entries logged")}</div><section className="member-panel member-food-panel"><div className="member-panel-head"><div><span className="member-eyebrow">ADD AN ENTRY</span><h2>What did you have?</h2></div><span className="member-tag">{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</span></div><form className="member-food-form" onSubmit={addMeal}><label>Meal or snack<input className="member-input" value={meal.name} onChange={(e) => setMeal({ ...meal, name: e.target.value })} placeholder="e.g. breakfast" required/></label><label>Calories (estimate)<input className="member-input" type="number" min="0" value={meal.calories} onChange={(e) => setMeal({ ...meal, calories: e.target.value })} placeholder="Optional"/></label><label>Protein (g)<input className="member-input" type="number" min="0" value={meal.protein} onChange={(e) => setMeal({ ...meal, protein: e.target.value })} placeholder="Optional"/></label><button className="member-primary" type="submit">＋ ADD ENTRY</button></form></section><section className="member-panel"><div className="member-panel-head"><div><span className="member-eyebrow">YOUR ENTRIES</span><h2>Recent food log</h2></div><button className="member-text-link" type="button" onClick={() => setRecords((current) => ({ ...current, meals: current.meals.filter((item) => item.date !== today()) }))}>CLEAR TODAY</button></div>{todayMeals.length ? <div className="member-meal-list">{todayMeals.map((item) => <div className="member-meal-row" key={item.id}><span><strong>{item.name}</strong><small>Today</small></span><span>{item.calories ? `${item.calories} kcal` : "—"}</span><span>{item.protein ? `${item.protein} g protein` : "—"}</span></div>)}</div> : <p className="member-muted">No entries today yet.</p>}</section><p className="member-safety-note">Nutrition targets may not suit everyone. If you have specific dietary needs or concerns, ask a parent or guardian and a registered dietitian or healthcare professional.</p></>}

          {section === "Gym occupancy" && <>
            <div className="occupancy-page-heading"><div>{title("FITGENAI · BENGALURU", "Gym occupancy", "See member check-ins at the gym and manage your own visit.")}</div><button type="button" className="member-secondary occupancy-refresh" onClick={refreshOccupancy} disabled={occupancyLoading}>↻ <span>REFRESH</span></button></div>
            {occupancyError && <div className="occupancy-error" role="alert">{occupancyError}</div>}
            <section className="occupancy-live-card">
              <div className="occupancy-live-card-top"><span><i/> LIVE MEMBER COUNT</span><span>{occupancy?.updated_at ? `UPDATED ${new Date(occupancy.updated_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}` : "CONNECTING"}</span></div>
              <div className="occupancy-live-main"><div className="occupancy-count-orbit"><span>{occupancyLoading && !occupancy ? "—" : occupancy?.member_count ?? 0}</span></div><div className="occupancy-live-copy"><span className="member-eyebrow">MEMBERS CHECKED IN NOW</span><h2>{occupancyLoading && !occupancy ? "Getting the latest count" : occupancy?.member_count === 1 ? "One member is training at FitGen" : `${occupancy?.member_count ?? 0} members are checked in`}</h2><p>The count refreshes every 30 seconds and when someone checks in or out.</p></div><span className="occupancy-pulse" aria-hidden="true"/></div>
              <div className="occupancy-live-card-bottom"><span><i/> FITGENAI TRAINING CLUB</span><span>MEMBER CHECK-INS · NOT A CAMERA COUNT</span></div>
            </section>
            <div className="occupancy-detail-grid">
              <section className={`occupancy-visit-card ${occupancy?.is_checked_in ? "is-active" : ""}`}><div className="occupancy-visit-card-head"><div><span className="member-eyebrow">YOUR VISIT</span><h2>{occupancy?.is_checked_in ? "You’re checked in" : "Start your gym visit"}</h2></div><span className={`occupancy-state ${occupancy?.is_checked_in ? "is-active" : ""}`}><i/>{occupancy?.is_checked_in ? "IN THE GYM" : "NOT CHECKED IN"}</span></div>{occupancy?.is_checked_in ? <><div className="occupancy-visit-details"><div><small>CHECKED IN</small><strong>{occupancy.checked_in_at ? new Date(occupancy.checked_in_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"}</strong></div><div><small>AUTO CHECK-OUT IN</small><strong>{occupancyTimeLeft}</strong></div></div><button className="occupancy-checkout-button" type="button" onClick={updateOccupancy} disabled={occupancyBusy}>{occupancyBusy ? "UPDATING…" : "CHECK OUT NOW ↗"}</button></> : <><p>Check in when you arrive. Remember to check out when you leave.</p><button className="occupancy-checkin-button" type="button" onClick={updateOccupancy} disabled={occupancyBusy || (occupancyLoading && !occupancy)}>{occupancyBusy ? "CHECKING IN…" : "CHECK IN AT FITGEN ↗"}</button></>}</section>
              <section className="occupancy-auto-card"><span className="occupancy-auto-icon">03<small>HRS</small></span><div><span className="member-eyebrow">AUTOMATIC CHECK-OUT</span><h2>Forgot to check out?</h2><p>Every visit ends automatically 3 hours after check-in, so an old visit won’t keep inflating the live count.</p></div></section>
            </div>
            <div className="occupancy-footnote"><span>●</span><p>Occupancy counts FitGenAI member check-ins only. Members who haven’t checked in, guests, and staff won’t be included. Auto check-out ends the gym visit record; it does not sign you out of your FitGenAI account.</p></div>
          </>}

          {section === "Workout log" && <>{title("TRAINING SESSION", "Log your sets & reps", "Record your exercise, sets and reps. Optional active time and device calorie readings are logged per exercise.")}<section className="member-panel member-log-panel"><form className="member-log-form" onSubmit={addWorkout}><label className="member-form-wide">Exercise<select className="member-input" value={workout.exercise} onChange={(e) => setWorkout({ ...workout, exercise: e.target.value })}>{UNIQUE_EXERCISES.map((item) => <option key={item}>{item}</option>)}</select></label><label>Sets<input className="member-input" type="number" min="1" max="20" value={workout.sets} onChange={(e) => setWorkout({ ...workout, sets: e.target.value })} required/></label><label>Reps per set<input className="member-input" type="number" min="1" max="100" value={workout.reps} onChange={(e) => setWorkout({ ...workout, reps: e.target.value })} required/></label><label>Load (kg) · optional<input className="member-input" type="number" min="0" max="500" step="0.5" value={workout.load} onChange={(e) => setWorkout({ ...workout, load: e.target.value })} placeholder="Bodyweight or leave blank"/></label><label>Active minutes for this exercise · optional<input className="member-input" type="number" min="1" max="600" value={workout.durationMin} onChange={(e) => setWorkout({ ...workout, durationMin: e.target.value })} placeholder="Exercise duration"/></label><label>Calories for this exercise · optional<input className="member-input" type="number" min="1" max="5000" value={workout.calories} onChange={(e) => setWorkout({ ...workout, calories: e.target.value })} placeholder="From watch or equipment"/></label><button className="member-primary member-form-wide" type="submit">SAVE EXERCISE ↗</button></form></section><section className="member-panel"><div className="member-panel-head"><div><span className="member-eyebrow">TODAY’S SESSION</span><h2>Exercises logged</h2></div><span className="member-tag">{records.workouts.filter((item) => item.date === today()).length} entries</span></div>{records.workouts.filter((item) => item.date === today()).length ? <div className="member-meal-list">{records.workouts.filter((item) => item.date === today()).map((item) => <div className="member-meal-row" key={item.id}><span><strong>{item.exercise}</strong><small>{item.date}</small></span><span>{item.sets} sets × {item.reps} reps</span><span>{item.durationMin ? `${item.durationMin} min` : item.load ? `${item.load} kg` : "Bodyweight"}</span></div>)}</div> : <p className="member-muted">Your saved exercises will appear here.</p>}</section></>}

          {section === "My plan" && <>{title("BUILT AROUND YOUR PROFILE", "Your personalized starter plan", "A flexible weekly outline based on your selected goal and experience. Ask your FitGen coach to adjust it for you.")}<div className="member-plan-banner"><span className="member-eyebrow">YOUR FOCUS</span><h2>{profile?.goal === "muscle_gain" ? "Build strength with a steady routine" : profile?.goal === "fat_loss" ? "Build fitness at your own pace" : "A balanced week of movement"}</h2><p>{labelOf(EXPERIENCE, profile?.experience)} · {labelOf(ACTIVITY, profile?.activity_level)} · {list(profile?.equipment)}</p><button className="member-secondary" type="button" onClick={onEdit}>UPDATE PROFILE PREFERENCES</button></div><div className="member-week-plan">{plan.map((item, index) => <article className={`member-day-card ${item.type === "Rest" ? "is-rest" : ""}`} key={item.day}><div className="member-day-number">0{index + 1}</div><div><span className="member-eyebrow">{item.day.toUpperCase()} · {item.type.toUpperCase()}</span><h2>{item.title}</h2><p>{item.detail}</p></div><span className="member-day-arrow">↗</span></article>)}</div><div className="member-note-banner">This is a starter outline, not a substitute for coaching. Scale down or rest if you feel unwell or uncomfortable.</div></>}

          {section === "Daily check-in" && <>{title("HOW ARE YOU FEELING?", "Daily check-in", "Take a moment to note how you feel today. This is for reflection, not a health assessment.")}<section className="member-panel member-checkin-panel"><form className="member-checkin-form" onSubmit={saveCheckin}><label>Energy today<select className="member-input" value={checkin.energy} onChange={(e) => setCheckin({ ...checkin, energy: e.target.value })}>{["Low", "Okay", "Good", "High"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Hours of sleep<input className="member-input" type="number" min="0" max="24" step="0.5" value={checkin.sleep} onChange={(e) => setCheckin({ ...checkin, sleep: e.target.value })}/></label><label>Time for movement (minutes)<input className="member-input" type="number" min="0" max="240" step="5" value={checkin.time} onChange={(e) => setCheckin({ ...checkin, time: e.target.value })}/></label><label>Muscle soreness<select className="member-input" value={checkin.soreness} onChange={(e) => setCheckin({ ...checkin, soreness: e.target.value })}>{["None", "A little", "Moderate", "A lot"].map((item) => <option key={item}>{item}</option>)}</select></label><div className="member-checkin-guidance"><span className="member-checkin-check">✓</span><p>{checkin.soreness === "A lot" || checkin.energy === "Low" ? "Consider a rest day or gentle movement. Listen to your body and ask a coach if you’re unsure." : "Pick an activity that feels manageable today. Rest is always an option."}</p></div><button className="member-primary" type="submit">{todayCheckin ? "UPDATE TODAY’S CHECK-IN" : "SAVE TODAY’S CHECK-IN"} ↗</button>{todayCheckin && <p className="member-saved-note">✓ Today’s check-in is saved in this browser.</p>}</form></section><section className="member-panel"><span className="member-eyebrow">RECENT CHECK-INS</span><h2>Your notes</h2>{records.checkins.length ? <div className="member-meal-list">{records.checkins.slice(0, 7).map((item) => <div className="member-meal-row" key={item.date}><span><strong>{item.date}</strong></span><span>{item.energy} energy</span><span>{item.sleep}h sleep</span></div>)}</div> : <p className="member-muted">Your previous check-ins will show here.</p>}</section></>}

          <footer className="member-footer"><span>FITGENAI · MEMBER SPACE</span><span>Your information is saved in this browser on this device.</span></footer>
        </div>
      </main>
    </div>
  );
}
