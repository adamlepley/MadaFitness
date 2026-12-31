export const capabilities = {
  dumbbell: [
    "Goblet squat",
    "Dumbbell floor press",
    "Dumbbell row",
    "Dumbbell Romanian deadlift",
    "Dumbbell curl",
    "Dumbbell shoulder press",
  ],
  "high cable": ["Lat pulldown", "Triceps pushdown"],
  "low cable": ["Seated cable row", "Cable curl"],
  "chest press": ["Machine chest press"],
  "leg extension": ["Leg extension"],
  "leg curl": ["Leg curl"],
  step: ["Step-up", "Step march"],
  treadmill: ["Treadmill walk", "Treadmill jog"],
  elliptical: ["Elliptical"],
  "upright bike": ["Upright ride"],
  "recumbent bike": ["Recumbent ride"],
  "rowing machine": ["Indoor rowing"],
  kettlebell: ["Kettlebell deadlift", "Kettlebell goblet squat"],
  band: ["Band pull-apart", "Band row", "Band curl"],
  barbell: ["Barbell deadlift", "Barbell row"],
  "leg press": ["Leg press"],
  "pull-up bar": ["Pull-up"],
  "jump rope": ["Jump rope"],
  other: [],
} as const;
export type Capability = keyof typeof capabilities;
export const categories = [
  "Strength machine",
  "Free weights",
  "Cardio",
  "Accessory",
  "Other",
];
export type Gear = {
  id: string;
  name: string;
  category: string;
  uses: Capability[];
  on: boolean;
};
const gear = (name: string, cat: number, ...uses: Capability[]): Gear => ({
  id: name,
  name,
  category: categories[cat],
  uses,
  on: true,
});
export const inventory = [
  gear(
    "Life Fitness multi-gym",
    0,
    "high cable",
    "low cable",
    "chest press",
    "leg extension",
    "leg curl",
  ),
  gear("Dumbbells", 1, "dumbbell"),
  gear("Aerobic step", 3, "step"),
  gear("Spirit treadmills × 2", 2, "treadmill"),
  gear("Spirit elliptical", 2, "elliptical"),
  gear("Life Fitness upright bike", 2, "upright bike"),
  gear("Life Fitness recumbent bike", 2, "recumbent bike"),
  { ...gear("Unidentified seated machine", 4, "other"), on: false },
];
export const goals = [
  "Build strength",
  "Build muscle",
  "Improve endurance",
  "General fitness",
  "Lose weight",
];
export const levels = ["Beginner", "Intermediate", "Advanced"];
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const types = [
  "Full body",
  "Upper body",
  "Lower body",
  "Cardio",
  "Strength + cardio",
  "Core & mobility",
];
export interface Profile {
  id: string;
  name: string;
  gender: string;
  age: string;
  metric: boolean;
  height: string;
  inches: string;
  weight: string;
  goal: string;
  level: string;
  days: number[];
  time: string;
  minutes: number;
  gear: Gear[];
  since: string;
}
export function localDay(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const date = (key: string) => new Date(key + "T12:00:00");
export function shift(key: string, delta: number) {
  const d = date(key);
  d.setDate(d.getDate() + delta);
  return localDay(d);
}
export const weekday = (key: string) => (date(key).getDay() + 6) % 7;
export const monday = (key: string) => shift(key, -weekday(key));
export const pretty = (key: string) =>
  date(key).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
export const clock = (seconds: number) =>
  [
    ...(seconds >= 3600 ? [Math.floor(seconds / 3600)] : []),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export const timeText = (t: string) =>
  new Date("2000-01-01T" + t).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
export function fresh(): Profile {
  return {
    id: crypto.randomUUID(),
    name: "",
    gender: "",
    age: "",
    metric: false,
    height: "",
    inches: "",
    weight: "",
    goal: goals[3],
    level: levels[0],
    days: [0, 2, 4],
    time: "07:00",
    minutes: 30,
    gear: inventory,
    since: localDay(),
  };
}
export function convert(p: Profile): Partial<Profile> {
  const h = p.metric
    ? Math.round(+p.height / 2.54)
    : Math.round((+p.height * 12 + +p.inches) * 2.54 * 10) / 10;
  return {
    metric: !p.metric,
    height: h ? String(p.metric ? Math.floor(h / 12) : h) : "",
    inches: h && p.metric ? String(h % 12) : "",
    weight: p.weight
      ? String(
          Math.round(
            +p.weight * (p.metric ? 1 / 0.45359237 : 0.45359237) * 10,
          ) / 10,
        )
      : "",
  };
}
export interface Plan {
  type: string;
  minutes: number;
  time: string;
}
export interface Entry {
  value: string;
  load: string;
  done: boolean;
}
export interface Move {
  name: string;
  gear: string;
  timed: boolean;
  sets: Entry[];
}
export interface Log {
  id: string;
  date: string;
  name: string;
  unit: string;
  seconds: number;
  moves: Move[];
  notes: string;
}
export interface Active extends Log {
  runningSince: number | null;
  timer?: { label: string; end: number };
  rest: number;
}
export interface Account {
  profile: Profile;
  calendar: Record<string, Plan | null>;
  history: Log[];
  active?: Active;
}
export function planFor(a: Account, key: string): Plan | null {
  if (key in a.calendar) return a.calendar[key];
  const p = a.profile,
    idx = p.days.indexOf(weekday(key));
  if (idx === -1 || key < p.since) return null;
  const count = p.days.length;
  const adjacent = p.days.includes((weekday(key) + 6) % 7);
  let type = types[0];
  if (p.goal === goals[2])
    type = count > 2 && idx % 3 === 2 ? types[4] : types[3];
  else if (p.goal === goals[3] || p.goal === goals[4])
    type =
      idx % 3 === 1 || adjacent
        ? types[3]
        : p.goal === goals[4] || idx % 3 === 2
          ? types[4]
          : types[0];
  else if (count >= 4 || adjacent || p.days.includes((weekday(key) + 1) % 7))
    type = [types[1], types[2], types[5]][idx % 3];
  if (count === 7 && idx === 6) type = types[5];
  return { type, minutes: p.minutes, time: p.time };
}
const body = [
  "Bodyweight squat",
  "Wall push-up",
  "Prone W raise",
  "Glute bridge",
  "Calf raise",
  "Reverse lunge",
  "Bird dog",
  "Dead bug",
  "Standing march",
  "Brisk walk",
  "Easy walk",
  "Shoulder circles",
  "Cat-cow",
];
const cardio = [
  "Step march",
  "Treadmill walk",
  "Treadmill jog",
  "Elliptical",
  "Upright ride",
  "Recumbent ride",
  "Indoor rowing",
  "Jump rope",
  "Standing march",
  "Brisk walk",
  "Easy walk",
];
export function library(p: Profile) {
  const options = body.map((name) => ({
    name,
    gear: "Bodyweight",
    timed: cardio.includes(name),
  }));
  for (const g of p.gear.filter((g) => g.on))
    for (const c of g.uses)
      for (const name of capabilities[c])
        if (!options.some((x) => x.name === name))
          options.push({ name, gear: g.name, timed: cardio.includes(name) });
  return options;
}
export function makeMove(
  base: Omit<Move, "sets">,
  count = 1,
  target = 10,
  done = false,
): Move {
  return {
    ...base,
    sets: Array.from({ length: count }, () => ({
      value: String(target),
      load: "",
      done,
    })),
  };
}
export function routine(p: Profile, plan: Plan, key: string): Move[] {
  const available = library(p);
  const idx = Math.max(0, p.days.indexOf(weekday(key)));
  const level = levels.indexOf(p.level);
  const choices = (names: string[]) =>
    names.map((n) => available.find((x) => x.name === n)).filter((x) => !!x);
  const pick = (...names: string[]) => {
    const pool = choices(names);
    const tools = pool.filter((x) => x.gear !== "Bodyweight");
    return tools.length ? tools[idx % tools.length] : pool[0];
  };
  const aerobic = pick(
    "Treadmill walk",
    "Elliptical",
    "Upright ride",
    "Recumbent ride",
    "Indoor rowing",
    "Step march",
    ...(level ? ["Treadmill jog", "Jump rope"] : []),
    "Brisk walk",
  );
  const squat = pick(
    "Goblet squat",
    "Leg press",
    "Kettlebell goblet squat",
    "Step-up",
    "Bodyweight squat",
  );
  const push = pick(
    "Machine chest press",
    "Dumbbell floor press",
    "Wall push-up",
  );
  const pull = pick(
    "Lat pulldown",
    "Dumbbell row",
    "Seated cable row",
    "Band row",
    ...(level === 2 ? ["Pull-up", "Barbell row"] : []),
    "Prone W raise",
  );
  const hip = pick(
    "Glute bridge",
    "Leg curl",
    ...(level
      ? [
          "Dumbbell Romanian deadlift",
          "Kettlebell deadlift",
          "Barbell deadlift",
        ]
      : []),
  );
  const core = choices([
    "Bird dog",
    "Dead bug",
    "Glute bridge",
    "Cat-cow",
    "Shoulder circles",
  ]);
  const group =
    plan.type === types[1]
      ? [
          push,
          pull,
          pick("Dumbbell curl", "Cable curl", "Band curl", "Shoulder circles"),
          pick("Triceps pushdown", "Dumbbell shoulder press", "Bird dog"),
          core[1],
        ]
      : plan.type === types[2]
        ? [
            squat,
            hip,
            pick("Leg extension", "Reverse lunge"),
            ...choices(["Calf raise", "Dead bug"]),
          ]
        : plan.type === types[5]
          ? core
          : [squat, push, pull, hip, core[idx % 2]];
  const timed = (name: string, min: number) =>
    makeMove(choices([name])[0], 1, min);
  const minutes = plan.minutes;
  const warm = minutes >= 30 ? 5 : 2;
  const result = [timed("Standing march", warm)];
  if (plan.type === types[3])
    result.push(makeMove(aerobic, 1, minutes - 2 * warm));
  else {
    const mixed = plan.type === types[4];
    const work = minutes - 2 * warm;
    const strength = mixed ? Math.ceil(work * 0.6) : work;
    const n = Math.min(group.length, Math.max(3, Math.floor(strength / 3)));
    const count = Math.max(
      1,
      Math.min(level === 0 ? 2 : 3, Math.floor(strength / (n * 1.6))),
    );
    const reps = p.goal === goals[0] ? 8 : p.goal === goals[1] ? 12 : 10;
    result.push(...group.slice(0, n).map((x) => makeMove(x, count, reps)));
    if (mixed) result.push(makeMove(aerobic, 1, work - strength));
  }
  return [...result, timed("Easy walk", warm)];
}
export function elapsed(a: Active, now = Date.now()) {
  return (
    a.seconds +
    (a.runningSince === null
      ? 0
      : Math.max(0, Math.floor((now - a.runningSince) / 1000)))
  );
}
export function launch(p: Profile, plan: Plan): Active {
  const key = localDay();
  return {
    id: crypto.randomUUID(),
    date: key,
    name: plan.type,
    unit: p.metric ? "kg" : "lb",
    seconds: 0,
    runningSince: Date.now(),
    rest: 60,
    moves: routine(p, plan, key),
    notes: "",
  };
}
export function completed(moves: Move[]) {
  return moves
    .map((m) => ({ ...m, sets: m.sets.filter((s) => s.done) }))
    .filter((m) => m.sets.length);
}
export function streak(history: Log[], today: string) {
  const weeks = new Set(history.map((h) => monday(h.date)));
  let week = monday(today);
  if (!weeks.has(week)) week = shift(week, -7);
  let n = 0;
  while (weeks.has(week)) {
    n++;
    week = shift(week, -7);
  }
  return n;
}
