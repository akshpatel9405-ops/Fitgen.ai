import { ACTIVITY, DIETS, EXPERIENCE, labelOf } from "./options";

const GOAL_PHRASE = {
  fat_loss: "lose fat",
  muscle_gain: "build muscle",
  maintenance: "stay fit",
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (items, empty) =>
  items.length ? items.map((i) => cap(i.replace(/_/g, " "))).join(", ") : empty;

export default function Dashboard({ user, profile, targets, onEdit }) {
  const firstName = user.full_name.split(" ")[0];

  return (
    <div className="pf-dash">
      <h1 className="pf-title">Hi, {firstName}</h1>
      <p className="pf-sub">
        Your daily targets to <strong>{GOAL_PHRASE[profile.goal]}</strong>.
      </p>

      <div className="pf-targets">
        <div className="pf-target">
          <span className="pf-target__label">Calories</span>
          <span className="pf-target__value">{targets.calories.toLocaleString()}</span>
          <span className="pf-target__unit">kcal per day</span>
        </div>
        <div className="pf-target">
          <span className="pf-target__label">Protein</span>
          <span className="pf-target__value">{targets.protein_g}</span>
          <span className="pf-target__unit">grams per day</span>
        </div>
        <div className="pf-target">
          <span className="pf-target__label">Water</span>
          <span className="pf-target__value">{targets.water_l}</span>
          <span className="pf-target__unit">litres per day</span>
        </div>
      </div>

      {targets.notes.map((n) => (
        <div key={n} className="pf-note">{n}</div>
      ))}

      <div className="pf-panels">
        <section className="pf-panel">
          <h2 className="pf-panel__title">How we worked it out</h2>
          <dl className="pf-dl">
            <dt>Resting energy (BMR)</dt><dd>{targets.bmr.toLocaleString()} kcal</dd>
            <dt>Maintenance (TDEE)</dt><dd>{targets.tdee.toLocaleString()} kcal</dd>
            <dt>Your target</dt><dd>{targets.calories.toLocaleString()} kcal</dd>
          </dl>
        </section>

        <section className="pf-panel">
          <div className="pf-panel__head">
            <h2 className="pf-panel__title">Your profile</h2>
            <button type="button" className="pf-link" onClick={onEdit}>Edit</button>
          </div>
          <dl className="pf-dl">
            <dt>Age / gender</dt><dd>{profile.age}, {cap(profile.gender)}</dd>
            <dt>Height / weight</dt><dd>{profile.height_cm} cm, {profile.weight_kg} kg</dd>
            <dt>Experience</dt><dd>{labelOf(EXPERIENCE, profile.experience)}</dd>
            <dt>Activity</dt><dd>{labelOf(ACTIVITY, profile.activity_level)}</dd>
            <dt>Equipment</dt><dd>{list(profile.equipment, "None")}</dd>
            <dt>Diet</dt><dd>{labelOf(DIETS, profile.diet_type)}</dd>
            <dt>Injuries</dt><dd>{list(profile.injuries, "None")}</dd>
          </dl>
        </section>
      </div>

      <p className="pf-disclaimer">
        FitGenAI gives general fitness guidance only and is not medical advice.
      </p>
    </div>
  );
}
