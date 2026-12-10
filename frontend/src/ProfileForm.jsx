import { useState } from "react";
import {
  ACTIVITY, DIETS, EQUIPMENT, EXPERIENCE, GENDERS, GOALS, INJURIES,
} from "./options";

const STEPS = ["About you", "Your training", "Food & health"];

const EMPTY = {
  gender: "", age: "", height_cm: "", weight_kg: "",
  goal: "", experience: "", activity_level: "",
  equipment: [], diet_type: "", injuries: [],
};

function Choice({ options, value, onChange, columns = 3 }) {
  return (
    <div className="pf-choices" style={{ "--cols": columns }} role="radiogroup">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`pf-choice ${value === o.value ? "is-on" : ""}`}
          onClick={() => onChange(o.value)}
        >
          <span className="pf-choice__label">{o.label}</span>
          {o.hint && <span className="pf-choice__hint">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

function Chips({ options, values, onToggle }) {
  return (
    <div className="pf-chips">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={values.includes(o.value)}
          className={`pf-chip ${values.includes(o.value) ? "is-on" : ""}`}
          onClick={() => onToggle(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Group({ label, children }) {
  return (
    <div className="pf-group">
      <div className="pf-group__label">{label}</div>
      {children}
    </div>
  );
}

export default function ProfileForm({ initial, onSave, onCancel, onSkip }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key) => (value) => {
    setError("");
    setForm((f) => ({ ...f, [key]: value }));
  };
  const toggle = (key) => (value) => {
    setError("");
    setForm((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }));
  };

  const validate = () => {
    if (step === 0) {
      if (!form.gender) return "Please choose your gender.";
      const age = Number(form.age);
      if (!Number.isInteger(age) || age < 14 || age > 90) return "Age must be between 14 and 90.";
      const h = Number(form.height_cm);
      if (!(h >= 100 && h <= 250)) return "Height must be between 100 and 250 cm.";
      const w = Number(form.weight_kg);
      if (!(w >= 30 && w <= 300)) return "Weight must be between 30 and 300 kg.";
    }
    if (step === 1) {
      if (!form.goal) return "Please choose your goal.";
      if (!form.experience) return "Please choose your experience level.";
      if (!form.activity_level) return "Please choose your activity level.";
      if (form.equipment.length === 0) return "Pick at least one type of equipment.";
    }
    if (step === 2 && !form.diet_type) return "Please choose your diet type.";
    return "";
  };

  const next = () => {
    const problem = validate();
    setError(problem);
    if (!problem) setStep((s) => s + 1);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    const problem = validate();
    if (problem) return setError(problem);

    setSaving(true);
    setError("");
    try {
      await onSave({
        ...form,
        age: Number(form.age),
        height_cm: Number(form.height_cm),
        weight_kg: Number(form.weight_kg),
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form className="pf-card" onSubmit={submit} noValidate>
      <div className="pf-steps" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
        {STEPS.map((name, i) => (
          <div key={name} className={`pf-step ${i <= step ? "is-done" : ""}`}>
            <span className="pf-step__bar" />
            <span className="pf-step__name">{name}</span>
          </div>
        ))}
      </div>

      <h1 className="pf-title">
        {initial ? "Edit your profile" : step === 0 ? "Let's set up your profile" : STEPS[step]}
      </h1>
      <p className="pf-sub">
        {step === 0 && "We use this to calculate your daily calorie, protein and water targets."}
        {step === 1 && "This shapes your weekly workout plan."}
        {step === 2 && "So your plan avoids exercises that could aggravate an injury."}
      </p>

      {step === 0 && (
        <>
          <Group label="Gender">
            <Choice options={GENDERS} value={form.gender} onChange={set("gender")} />
          </Group>
          <div className="pf-grid3">
            <label className="pf-field">
              <span className="pf-group__label">Age</span>
              <input className="pf-input" type="number" inputMode="numeric" min="14" max="90"
                placeholder="25" value={form.age} onChange={(e) => set("age")(e.target.value)} />
            </label>
            <label className="pf-field">
              <span className="pf-group__label">Height (cm)</span>
              <input className="pf-input" type="number" inputMode="decimal" min="100" max="250"
                placeholder="175" value={form.height_cm} onChange={(e) => set("height_cm")(e.target.value)} />
            </label>
            <label className="pf-field">
              <span className="pf-group__label">Weight (kg)</span>
              <input className="pf-input" type="number" inputMode="decimal" min="30" max="300"
                step="0.1" placeholder="70" value={form.weight_kg} onChange={(e) => set("weight_kg")(e.target.value)} />
            </label>
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <Group label="Main goal">
            <Choice options={GOALS} value={form.goal} onChange={set("goal")} />
          </Group>
          <Group label="Training experience">
            <Choice options={EXPERIENCE} value={form.experience} onChange={set("experience")} />
          </Group>
          <Group label="Daily activity level">
            <Choice options={ACTIVITY} value={form.activity_level} onChange={set("activity_level")} columns={2} />
          </Group>
          <Group label="Equipment you can use (pick all that apply)">
            <Chips options={EQUIPMENT} values={form.equipment} onToggle={toggle("equipment")} />
          </Group>
        </>
      )}

      {step === 2 && (
        <>
          <Group label="Diet type">
            <Choice options={DIETS} value={form.diet_type} onChange={set("diet_type")} columns={2} />
          </Group>
          <Group label="Any injuries or pain areas? (leave empty if none)">
            <Chips options={INJURIES} values={form.injuries} onToggle={toggle("injuries")} />
          </Group>
          <p className="pf-disclaimer">
            FitGenAI gives general fitness guidance only and is not medical advice. If you have a
            medical condition, please check with a doctor before starting a new programme.
          </p>
        </>
      )}

      {error && <div className="pf-error" role="alert">{error}</div>}

      <div className="pf-actions">
        {step > 0 ? (
          <button type="button" className="pf-btn pf-btn--ghost" onClick={() => { setError(""); setStep(step - 1); }}>
            Back
          </button>
        ) : onCancel ? (
          <button type="button" className="pf-btn pf-btn--ghost" onClick={onCancel}>Cancel</button>
        ) : <span />}
        <div className="pf-actions__end">
          {onSkip && <button type="button" className="pf-btn pf-btn--ghost" onClick={onSkip}>Skip for now</button>}
          <button type="submit" className="pf-btn" disabled={saving}>
            {saving ? "Saving..." : step < STEPS.length - 1 ? "Continue" : "Save and see my targets"}
          </button>
        </div>
      </div>
    </form>
  );
}
