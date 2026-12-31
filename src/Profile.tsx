import { useState, type ReactNode } from "react";
import {
  UserRound,
  Target,
  CalendarDays,
  Dumbbell,
  Check,
  ArrowRight,
  ArrowLeft,
  LockKeyhole,
  ChevronDown,
  Plus,
  Pencil,
  Activity,
  BicepsFlexed,
  HeartPulse,
  Scale,
  Zap,
  X,
  Trash2,
  Bike,
  Box,
  Cable,
} from "lucide-react";
import {
  categories,
  capabilities,
  convert,
  days,
  fresh,
  goals,
  levels,
  type Capability,
  type Gear,
  type Profile,
} from "./model";

export function Logo() {
  return (
    <div className="logo">
      <svg viewBox="4 15 54 34" aria-hidden>
        <path
          fill="currentColor"
          d="M6 46 20 18h10l2 14 13-14h11l-7 28H39l4-15-14 15h-4l-3-15-7 15z"
        />
      </svg>
      MADA<span>FITNESS</span>
    </div>
  );
}
export function Select({
  children,
  value,
  change,
  label,
  required = false,
}: {
  children: ReactNode;
  value: string;
  change: (v: string) => void;
  label: string;
  required?: boolean;
}) {
  return (
    <span className="select">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
        required={required}
      >
        {children}
      </select>
      <ChevronDown size={17} />
    </span>
  );
}
export function Options({
  items,
  value,
  change,
  label,
}: {
  items: string[];
  value: string;
  change: (v: string) => void;
  label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {items.map((x) => (
        <button
          type="button"
          key={x}
          aria-pressed={x === value}
          onClick={() => change(x)}
        >
          {x}
        </button>
      ))}
    </div>
  );
}
export function Equipment({
  items,
  change,
  editing,
}: {
  items: Gear[];
  change: (list: Gear[]) => void;
  editing?: (open: boolean) => void;
}) {
  const [draft, setDraft] = useState<Gear>();
  function edit(g?: Gear) {
    setDraft(g);
    editing?.(!!g);
  }
  function replace(g: Gear) {
    change(
      items.some((x) => x.id === g.id)
        ? items.map((x) => (x.id === g.id ? g : x))
        : [...items, g],
    );
  }
  if (draft) {
    const uses = draft.uses;
    return (
      <div className="stack">
        <div className="spread">
          <h3>Equipment details</h3>
          <button
            type="button"
            className="icon"
            onClick={() => edit()}
            aria-label="Cancel equipment changes"
          >
            <X />
          </button>
        </div>
        <label>
          Equipment name
          <input
            maxLength={54}
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="e.g. Cable station"
          />
        </label>
        <label>
          Category
          <Select
            label="Category"
            value={draft.category}
            change={(category) => setDraft({ ...draft, category })}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </label>
        <div>
          <h4>What does it support?</h4>
          <p>Select all that apply. Choose Other for manual logging only.</p>
        </div>
        <div className="wrap">
          {(Object.keys(capabilities) as Capability[]).map((c) => (
            <button
              type="button"
              className="chip"
              key={c}
              aria-pressed={uses.includes(c)}
              onClick={() =>
                setDraft({
                  ...draft,
                  uses: uses.includes(c)
                    ? uses.filter((x) => x !== c)
                    : [...uses, c],
                })
              }
            >
              {c}
            </button>
          ))}
        </div>
        <div className="row">
          {items.some((x) => x.id === draft.id) && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                if (confirm("Remove this item from your gym?")) {
                  change(items.filter((x) => x.id !== draft.id));
                  edit();
                }
              }}
            >
              <Trash2 size={16} />
              Remove
            </button>
          )}
          <button
            type="button"
            className="primary grow"
            disabled={!draft.name.trim() || !uses.length}
            onClick={() => {
              replace({ ...draft, name: draft.name.trim() });
              edit();
            }}
          >
            Save equipment
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="gear">
      {items.map((g) => {
        const Icon =
          [Cable, Dumbbell, Bike, Box, Box][categories.indexOf(g.category)] ||
          Box;
        return (
          <div className="gearRow" key={g.id}>
            <button
              type="button"
              aria-pressed={g.on}
              className="toggle"
              onClick={() => replace({ ...g, on: !g.on })}
            >
              <Icon size={20} />
              <span className="grow">
                {g.name}
                <small>
                  {g.category} · {g.uses.join(", ")}
                </small>
              </span>
              <i>{g.on && <Check size={15} strokeWidth={3} />}</i>
            </button>
            <button
              type="button"
              aria-label={"Edit " + g.name}
              className="icon"
              onClick={() => edit(g)}
            >
              <Pencil size={16} />
            </button>
          </div>
        );
      })}
      <button
        className="text"
        type="button"
        onClick={() =>
          edit({
            name: "",
            category: categories[0],
            uses: [],
            on: true,
            id: crypto.randomUUID(),
          })
        }
      >
        <Plus size={18} />
        Add equipment
      </button>
    </div>
  );
}
const steps = ["Profile", "Goals", "Schedule", "Equipment"];
const titles = [
  "Build your profile",
  "Choose your goal",
  "Set your schedule",
  "Set up your gym",
];
const leads = [
  "Tell us a little about yourself to personalize your training.",
  "What would you like to focus on first?",
  "Pick the days and times that work for you.",
  "Check what’s available. You can always train with bodyweight.",
];
const blurbs = [
  "Focus on lower-rep strength sets",
  "Train with higher-rep resistance sets",
  "Spend more time on steady cardio",
  "Balance strength and cardio",
  "Combine aerobic work and resistance training",
];

export function Setup({
  initial,
  cancel,
  save,
}: {
  initial?: Profile;
  cancel?: () => void;
  save: (p: Profile) => void;
}) {
  const [p, set] = useState(initial || fresh);
  const patch = (part: Partial<Profile>) => set({ ...p, ...part });
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  function jump(next: number) {
    setStep(next);
    window.scrollTo(0, 0);
  }
  function field(
    k: "age" | "height" | "inches" | "weight",
    placeholder: string,
    unit: string,
    min: number,
    max: number,
    label: string,
    decimal = false,
  ) {
    return (
      <span className="input">
        <input
          aria-label={label}
          type="number"
          inputMode={decimal ? "decimal" : "numeric"}
          step={decimal ? "0.1" : 1}
          min={min}
          max={max}
          value={p[k]}
          placeholder={placeholder}
          required={k === "height" && !!p.inches}
          onChange={(e) => patch({ [k]: e.target.value })}
        />
        <span>{unit}</span>
      </span>
    );
  }
  return (
    <main className="setup">
      <aside className="photo">
        <Logo />
        <div className="motto">
          <div className="slashes" aria-hidden>
            <i />
            <i />
            <i />
          </div>
          SHOW UP.
          <br />
          <em>LEVEL UP.</em>
        </div>
      </aside>
      <section className="setupBody">
        {cancel && (
          <button
            className="cancel icon"
            aria-label="Cancel setup"
            onClick={cancel}
          >
            <X />
          </button>
        )}
        <div className="wizard">
          <ol className="steps">
            {[UserRound, Target, CalendarDays, Dumbbell].map((Icon, i) => (
              <li
                key={i}
                aria-current={step === i ? "step" : undefined}
                className={i < step ? "passed" : ""}
              >
                <span>{i < step ? <Check /> : <Icon />}</span>
                {steps[i]}
              </li>
            ))}
          </ol>
          <form
            key={step}
            className="enter"
            onSubmit={(e) => {
              e.preventDefault();
              if (editing) return;
              if (step < 3) jump(step + 1);
              else save({ ...p, name: p.name.trim() });
            }}
          >
            <h1>
              {step === 0 && initial ? "Edit your profile" : titles[step]}
            </h1>
            <p className="lead">{leads[step]}</p>
            {step === 0 && (
              <div className="stack">
                <label>
                  First name
                  <span className="input">
                    <UserRound size={19} />
                    <input
                      placeholder="Enter your first name"
                      value={p.name}
                      autoComplete="given-name"
                      maxLength={32}
                      required
                      pattern=".*\S.*"
                      onChange={(e) => patch({ name: e.target.value })}
                    />
                  </span>
                </label>
                <div className="pair">
                  <label>
                    Age{field("age", "e.g. 28", "yrs", 18, 120, "Age")}
                  </label>
                  <label>
                    Gender
                    <Select
                      label="Gender"
                      value={p.gender}
                      change={(gender) => patch({ gender })}
                    >
                      <option value="">Select gender</option>
                      {[
                        "Male",
                        "Female",
                        "Non-binary",
                        "Other",
                        "Prefer not to say",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </Select>
                  </label>
                </div>
                <div className="measure spread">
                  <h4>Measurements</h4>
                  <Options
                    label="Units"
                    items={["Imperial", "Metric"]}
                    value={p.metric ? "Metric" : "Imperial"}
                    change={(unit) => {
                      if ((unit === "Metric") !== p.metric) patch(convert(p));
                    }}
                  />
                </div>
                <div className="pair">
                  <div className="field">
                    Height
                    <div className="row height">
                      {p.metric ? (
                        field(
                          "height",
                          "175",
                          "cm",
                          30,
                          300,
                          "Height in centimeters",
                          true,
                        )
                      ) : (
                        <>
                          {field("height", "5", "ft", 1, 9, "Height in feet")}
                          {field(
                            "inches",
                            "9",
                            "in",
                            0,
                            11,
                            "Additional inches",
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <label>
                    Weight
                    {field(
                      "weight",
                      p.metric ? "70" : "155",
                      p.metric ? "kg" : "lbs",
                      1,
                      p.metric ? 700 : 1500,
                      "Weight",
                      true,
                    )}
                  </label>
                </div>
              </div>
            )}
            {step === 1 && (
              <div className="stack">
                <div className="choices">
                  {goals.map((g, i) => {
                    const Icon = [
                      Dumbbell,
                      BicepsFlexed,
                      Activity,
                      HeartPulse,
                      Scale,
                    ][i];
                    return (
                      <button
                        type="button"
                        key={g}
                        aria-pressed={p.goal === g}
                        onClick={() => patch({ goal: g })}
                      >
                        <Icon />
                        <span className="grow">
                          {g}
                          <small>{blurbs[i]}</small>
                        </span>
                        {p.goal === g && <Check size={19} />}
                      </button>
                    );
                  })}
                </div>
                <div className="field">
                  Experience
                  <Options
                    label="Experience"
                    items={levels}
                    value={p.level}
                    change={(level) => patch({ level })}
                  />
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="stack">
                <div className="field">
                  Training days
                  <div className="dayPicker">
                    {days.map((day, i) => (
                      <button
                        type="button"
                        key={day}
                        aria-pressed={p.days.includes(i)}
                        onClick={() =>
                          patch({
                            days: p.days.includes(i)
                              ? p.days.filter((d) => d !== i)
                              : [...p.days, i].sort(),
                          })
                        }
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pair">
                  <label>
                    Start time
                    <input
                      type="time"
                      value={p.time}
                      required
                      onChange={(e) => patch({ time: e.target.value })}
                    />
                  </label>
                  <label>
                    Session length
                    <Select
                      label="Session length"
                      value={String(p.minutes)}
                      change={(v) => patch({ minutes: +v })}
                    >
                      {[15, 20, 30, 45, 60].map((n) => (
                        <option key={n} value={n}>
                          {n} min
                        </option>
                      ))}
                    </Select>
                  </label>
                </div>
                <p className="notice">
                  <Zap size={19} />
                  {p.days.length
                    ? p.days.length +
                      " sessions per week · " +
                      p.days.length * p.minutes +
                      " minutes total"
                    : "Choose at least one training day."}
                </p>
                <p>
                  These are general suggestions for adults. Start at a
                  comfortable effort and allow time for recovery between
                  workouts.
                </p>
              </div>
            )}
            {step === 3 && (
              <Equipment
                items={p.gear}
                change={(gear) => patch({ gear })}
                editing={setEditing}
              />
            )}
            {!editing && (
              <div className="actions">
                {step > 0 && (
                  <button
                    className="secondary"
                    type="button"
                    onClick={() => jump(step - 1)}
                  >
                    <ArrowLeft size={18} />
                    Back
                  </button>
                )}
                <button
                  className="primary grow"
                  disabled={step === 2 && !p.days.length}
                >
                  {step === 3
                    ? initial
                      ? "Save profile"
                      : "Create my plan"
                    : "Continue"}
                  <ArrowRight size={20} />
                </button>
              </div>
            )}
            <p className="private">
              <LockKeyhole size={15} />
              Your data stays on this device.
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
