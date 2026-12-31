import { useState } from "react";
import {
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  House,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Trophy,
  UserRound,
  X,
  Download,
  Trash2,
  ArrowRight,
} from "lucide-react";
import { Equipment, Logo, Select } from "./Profile";
import {
  type Account,
  type Profile,
  type Plan,
  type Log,
  clock,
  localDay,
  launch,
  planFor,
  pretty,
  shift,
  days,
  monday,
  routine,
  streak,
  timeText,
  types,
  date,
} from "./model";
import { Live, Retro } from "./Workout";

function Stats({ a, today }: { a: Account; today: string }) {
  const week = monday(today);
  const logs = a.history.filter((l) => l.date >= week && l.date <= today);
  const trainingDays = new Set(logs.map((l) => l.date)).size;
  const target = a.profile.days.length;
  return (
    <section className="panel stack">
      <div className="spread">
        <h2>This week</h2>
        <span className="flame">
          <Flame size={18} />
          {streak(a.history, today)} week streak
        </span>
      </div>
      <div>
        <strong className="digits">
          {trainingDays} / {target}
        </strong>{" "}
        <span className="muted">days trained</span>
        <progress max={target} value={trainingDays} />
      </div>
      <p>
        {trainingDays >= target
          ? "Weekly goal reached. Great work!"
          : !trainingDays
            ? "Your first session of the week starts here."
            : target - trainingDays === 1
              ? "One more day to reach your goal."
              : "Keep going. Every session counts."}
      </p>
      <div className="numbers">
        <span>
          {logs.length}
          <small>Workouts</small>
        </span>
        <span>
          {Math.round(logs.reduce((s, l) => s + l.seconds, 0) / 60)}
          <small>Minutes</small>
        </span>
        <span>
          {logs.flatMap((l) => l.moves).flatMap((m) => m.sets).length}
          <small>Sets</small>
        </span>
      </div>
    </section>
  );
}
function History({ a, remove }: { a: Account; remove: (log: Log) => void }) {
  return (
    <section className="panel stack">
      <h2>Workout history</h2>
      {a.history.length === 0 ? (
        <p>Finish a session or log a past workout to see your history here.</p>
      ) : (
        a.history.map((log) => (
          <details key={log.id}>
            <summary>
              <b>{log.name}</b>
              <small>
                {pretty(log.date)}, {log.date.slice(0, 4)} ·{" "}
                {clock(log.seconds)} · {log.moves.length} exercises
              </small>
            </summary>
            {log.moves.map((m, i) => (
              <div className="line" key={i}>
                <b>{m.name}</b>
                <small>
                  {m.sets
                    .map(
                      (s) =>
                        s.value +
                        (m.timed ? " min" : " reps") +
                        (s.load ? " × " + s.load + " " + log.unit : ""),
                    )
                    .join(" · ")}
                </small>
              </div>
            ))}
            {log.notes && <p className="notes">{log.notes}</p>}
            <button
              className="text danger"
              onClick={() => {
                if (confirm("Delete this entry from your history?"))
                  remove(log);
              }}
            >
              <Trash2 size={15} />
              Delete workout
            </button>
          </details>
        ))
      )}
    </section>
  );
}
function Editor({
  a,
  day,
  close,
  change,
}: {
  a: Account;
  day: string;
  close: () => void;
  change: (c: Account["calendar"]) => void;
}) {
  const p = a.profile;
  const original = planFor(a, day);
  const [plan, set] = useState<Plan>(
    original || { type: types[0], time: p.time, minutes: p.minutes },
  );
  const [dest, setDest] = useState(day);
  const calendar = { ...a.calendar };
  return (
    <form
      className="panel stack enter"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          dest !== day &&
          planFor(a, dest) &&
          !confirm("Replace the session on " + pretty(dest) + "?")
        )
          return;
        if (original && dest !== day) calendar[day] = null;
        calendar[dest] = plan;
        change(calendar);
      }}
    >
      <div className="spread">
        <h2>{original ? "Edit session" : "Add session"}</h2>
        <button
          type="button"
          className="icon"
          onClick={close}
          aria-label="Cancel"
        >
          <X />
        </button>
      </div>
      <div className="pair">
        <label>
          Date
          <input
            type="date"
            min={localDay()}
            value={dest}
            required
            onChange={(e) => setDest(e.target.value)}
          />
        </label>
        <label>
          Start time
          <input
            type="time"
            value={plan.time}
            required
            onChange={(e) => set({ ...plan, time: e.target.value })}
          />
        </label>
      </div>
      <label>
        Workout
        <Select
          label="Workout"
          value={plan.type}
          change={(type) => set({ ...plan, type })}
        >
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
      </label>
      <label>
        Session length
        <Select
          label="Session length"
          value={String(plan.minutes)}
          change={(x) => set({ ...plan, minutes: +x })}
        >
          {[15, 20, 30, 45, 60].map((x) => (
            <option key={x} value={x}>
              {x} min
            </option>
          ))}
        </Select>
      </label>
      <button className="primary">Save session</button>
      {original && (
        <button
          type="button"
          className="text danger"
          onClick={() => change({ ...calendar, [day]: null })}
        >
          Make this a rest day
        </button>
      )}
      {day in calendar && (
        <button
          type="button"
          className="text"
          onClick={() => {
            delete calendar[day];
            change(calendar);
          }}
        >
          <RotateCcw size={15} />
          Restore weekly plan
        </button>
      )}
    </form>
  );
}
function Preview({ p, plan, day }: { p: Profile; plan: Plan; day: string }) {
  return (
    <section className="panel">
      <div className="spread">
        <h2>Session plan</h2>
        <small>{p.level}</small>
      </div>
      <p className="rationale">
        {p.goal} ·{" "}
        {p.minutes === plan.minutes
          ? "Your usual " + plan.minutes + " minutes"
          : plan.minutes + " minutes"}{" "}
        · {p.gear.filter((g) => g.on).length} equipment items available
      </p>
      {routine(p, plan, day).map((m, i) => (
        <div className="line spread" key={i}>
          <div className="grow">
            <b>{m.name}</b>
            <small>{m.gear}</small>
          </div>
          <span>
            {m.timed
              ? m.sets[0].value + " min"
              : m.sets.length + " × " + m.sets[0].value + " reps"}
          </span>
        </div>
      ))}
      <small>
        Targets are adjustable. Use a comfortable load, take breaks as needed
        and stop if you feel pain.
      </small>
    </section>
  );
}
const tabs = ["Today", "Schedule", "Progress", "Equipment", "Profile"];
interface Props {
  a: Account;
  accounts: Account[];
  update: (a: Account) => void;
  setup: (p?: Profile) => void;
  select: (id: string) => void;
  remove: () => void;
}
export function Dashboard({
  a,
  accounts,
  update,
  setup,
  select,
  remove,
}: Props) {
  const p = a.profile,
    today = localDay();
  const [tab, setTab] = useState("Today");
  const [focus, setFocus] = useState(today);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"live" | "log" | "">("");
  const [quick, setQuick] = useState(types[0]);
  const day = tab === "Schedule" ? focus : today;
  const plan = planFor(a, day);
  const logs = a.history.filter((log) => log.date === day);
  const week = monday(day);
  const planToday = tab === "Today";
  const change = (part: Partial<Account>) => update({ ...a, ...part });
  function go(dest: string, key = today) {
    setMode("");
    setTab(dest);
    setEditing(false);
    setFocus(key);
    setMessage("");
    window.scrollTo(0, 0);
  }
  function log() {
    setMode("log");
    window.scrollTo(0, 0);
  }
  function start() {
    if (!a.active)
      change({
        active: launch(
          p,
          plan || { type: quick, minutes: p.minutes, time: p.time },
        ),
      });
    setMode("live");
    window.scrollTo(0, 0);
  }
  function finish(entry: Log) {
    change({
      history: [entry, ...a.history].sort((x, y) =>
        y.date.localeCompare(x.date),
      ),
      active: mode === "live" ? undefined : a.active,
    });
    go("Progress");
    setMessage(entry.name + " saved · " + clock(entry.seconds));
  }
  const content =
    mode === "live" && a.active ? (
      <Live
        p={p}
        a={a.active}
        save={(active) => change({ active })}
        finish={finish}
        back={() => go("Today")}
        discard={() => {
          change({ active: undefined });
          go("Today");
        }}
      />
    ) : mode === "log" ? (
      <Retro
        account={a}
        day={day > today ? today : day}
        finish={finish}
        back={() => go(tab, day)}
      />
    ) : null;
  const next = Array.from({ length: 28 }, (_, i) => shift(day, i + 1)).find(
    (k) => planFor(a, k),
  );
  return (
    <div className="app">
      <header>
        <div>
          <button onClick={() => go("Today")}>
            <Logo />
          </button>
          <nav>
            {[
              House,
              CalendarDays,
              ChartNoAxesCombined,
              Dumbbell,
              UserRound,
            ].map((Icon, i) => (
              <button
                key={i}
                aria-current={!content && tab === tabs[i] ? "page" : undefined}
                onClick={() => go(tabs[i])}
              >
                <Icon size={18} />
                {tabs[i]}
              </button>
            ))}
          </nav>
          <button
            className="avatar"
            aria-label="Manage profiles"
            onClick={() => go("Profile")}
          >
            {p.name.slice(0, 1).toUpperCase()}
          </button>
        </div>
      </header>
      <main className="main">
        {content || (
          <div className="stack enter" key={tab}>
            {a.active && (
              <button className="resume spread" onClick={start}>
                <Play size={17} fill="currentColor" />
                Resume {a.active.name}
                <ArrowRight size={18} />
              </button>
            )}
            {message && (
              <div className="notice" role="status">
                <Trophy size={24} />
                <div className="grow">
                  <b>Workout complete!</b>
                  <small>{message}</small>
                </div>
                <button
                  className="icon"
                  aria-label="Dismiss"
                  onClick={() => setMessage("")}
                >
                  <X />
                </button>
              </div>
            )}
            <div className="spread pageTitle">
              <h1>
                {planToday
                  ? "Hi, " + p.name
                  : tab === "Equipment"
                    ? "Your equipment"
                    : tab === "Profile"
                      ? "Your profile"
                      : tab}
              </h1>
              {["Today", "Schedule", "Progress"].includes(tab) && (
                <button className="secondary" onClick={log}>
                  <Plus size={17} />
                  Log workout
                </button>
              )}
            </div>
            {(planToday || tab === "Schedule") && (
              <>
                <div className="weekBox panel">
                  <div className="spread">
                    <h3>
                      {pretty(week)} – {pretty(shift(week, 6))}
                    </h3>
                    {planToday ? (
                      <button className="text" onClick={() => go("Schedule")}>
                        Schedule
                        <ChevronRight size={16} />
                      </button>
                    ) : (
                      <div className="row">
                        <button
                          className="icon"
                          aria-label="Previous week"
                          onClick={() => go("Schedule", shift(day, -7))}
                        >
                          <ChevronLeft />
                        </button>
                        <button className="text" onClick={() => go("Schedule")}>
                          Today
                        </button>
                        <button
                          className="icon"
                          aria-label="Next week"
                          onClick={() => go("Schedule", shift(day, 7))}
                        >
                          <ChevronRight />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="calendar">
                    {days.map((label, i) => {
                      const k = shift(week, i),
                        session = planFor(a, k),
                        done = a.history.some((l) => l.date === k);
                      return (
                        <button
                          aria-label={
                            pretty(k) +
                            " " +
                            (done ? "Completed" : session?.type || "Rest day")
                          }
                          key={k}
                          aria-pressed={day === k}
                          onClick={() => go("Schedule", k)}
                        >
                          <small>{label}</small>
                          <b>{date(k).getDate()}</b>
                          {done ? (
                            <Check size={16} />
                          ) : session ? (
                            <i />
                          ) : (
                            <span />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="columns">
                  <div className="stack">
                    {editing ? (
                      <Editor
                        a={a}
                        day={day}
                        close={() => setEditing(false)}
                        change={(calendar) => {
                          change({ calendar });
                          setEditing(false);
                          setMessage("");
                          go(
                            "Schedule",
                            Object.keys(calendar).find(
                              (k) =>
                                calendar[k] && calendar[k] !== a.calendar[k],
                            ) || day,
                          );
                        }}
                      />
                    ) : (
                      <>
                        <section className="hero">
                          <div className="spread">
                            <b>
                              {day === today ? "Today" : pretty(day)}
                              {plan ? " · " + timeText(plan.time) : ""}
                            </b>
                            {day >= today && (
                              <button
                                className="icon"
                                aria-label="Edit session"
                                onClick={() => setEditing(true)}
                              >
                                <Pencil size={18} />
                              </button>
                            )}
                          </div>
                          <h2 className="display">
                            {logs.length
                              ? "Workout complete"
                              : plan?.type || "Rest day"}
                          </h2>
                          {logs.length ? (
                            <p>{logs.map((l) => l.name).join(" · ")}</p>
                          ) : plan ? (
                            <p className="row">
                              <Clock3 size={17} />
                              {plan.minutes} min <Dumbbell size={17} />
                              {routine(p, plan, day).length} exercises
                            </p>
                          ) : (
                            <p>
                              {next
                                ? "Next up · " +
                                  pretty(next) +
                                  " · " +
                                  planFor(a, next)?.type
                                : "No session scheduled"}
                            </p>
                          )}
                          {day === today && !a.active && (
                            <div className="wrap">
                              {!plan && (
                                <Select
                                  label="Quick workout"
                                  value={quick}
                                  change={setQuick}
                                >
                                  {types.map((t) => (
                                    <option key={t}>{t}</option>
                                  ))}
                                </Select>
                              )}
                              <button className="primary" onClick={start}>
                                <Play fill="currentColor" size={17} />
                                {logs.length
                                  ? "Train again"
                                  : plan
                                    ? "Start workout"
                                    : "Quick start"}
                              </button>
                            </div>
                          )}
                          {day > today && (
                            <button
                              className="secondary"
                              onClick={() => setEditing(true)}
                            >
                              {plan ? "Edit" : "Add"} session
                            </button>
                          )}
                          {day < today && (
                            <button className="secondary" onClick={log}>
                              Log this day
                            </button>
                          )}
                        </section>
                        {plan && <Preview p={p} plan={plan} day={day} />}
                      </>
                    )}
                  </div>
                  <div className="stack">
                    <Stats a={a} today={today} />
                    <section className="panel stack">
                      <h2>Coming up</h2>
                      {Array.from({ length: 28 }, (_, i) => shift(today, i + 1))
                        .filter((d) => planFor(a, d))
                        .slice(0, 3)
                        .map((k) => (
                          <button
                            className="upcoming spread"
                            key={k}
                            onClick={() => go("Schedule", k)}
                          >
                            <span>
                              {planFor(a, k)?.type}
                              <small>
                                {pretty(k)} · {timeText(planFor(a, k)!.time)}
                              </small>
                            </span>
                            <ChevronRight size={18} />
                          </button>
                        ))}
                      <button className="text left" onClick={() => setup(p)}>
                        <Pencil size={16} />
                        Edit weekly routine
                      </button>
                    </section>
                  </div>
                </div>
              </>
            )}
            {tab === "Progress" && (
              <div className="columns">
                <History
                  a={a}
                  remove={(l) =>
                    change({ history: a.history.filter((x) => x.id !== l.id) })
                  }
                />
                <div className="stack">
                  <Stats a={a} today={today} />
                  <section className="panel stack">
                    <h2>Milestones</h2>
                    {[1, 5, 10, 25, 50, 100].map((n) => (
                      <div
                        key={n}
                        className={
                          "row " + (a.history.length >= n ? "earned" : "muted")
                        }
                      >
                        <Trophy size={20} />
                        {n === 1 ? "First workout" : n + " workouts"}
                        {a.history.length >= n && <Check size={16} />}
                      </div>
                    ))}
                  </section>
                </div>
              </div>
            )}
            {tab === "Equipment" && (
              <section className="narrow stack">
                <p>
                  Toggle equipment to update upcoming sessions. Edit an item to
                  change its capabilities. Bodyweight exercises are always
                  available.
                </p>
                <Equipment
                  items={p.gear}
                  change={(gear) => change({ profile: { ...p, gear } })}
                />
              </section>
            )}
            {tab === "Profile" && (
              <div className="columns">
                <section className="panel stack">
                  <h2>{p.name}</h2>
                  <p>
                    {[
                      p.age && p.age + " years",
                      p.gender,
                      p.height &&
                        (p.metric
                          ? p.height + " cm"
                          : p.height + " ft " + (p.inches || 0) + " in"),
                      p.weight && p.weight + (p.metric ? " kg" : " lb"),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <h3>
                    {p.goal} · {p.level}
                  </h3>
                  <p>
                    {p.days.map((d) => days[d]).join(", ")} · {timeText(p.time)}{" "}
                    · {p.minutes} min
                  </p>
                  <button className="primary" onClick={() => setup(p)}>
                    Edit profile & plan
                    <Pencil size={17} />
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      const url = URL.createObjectURL(
                        new Blob([JSON.stringify(a, null, 2)], {
                          type: "application/json",
                        }),
                      );
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = "mada-" + today + ".json";
                      link.click();
                      setTimeout(() => URL.revokeObjectURL(url), 1000);
                    }}
                  >
                    <Download size={17} />
                    Export my data
                  </button>
                  <button
                    className="text danger"
                    onClick={() => {
                      if (
                        confirm(
                          "Delete " +
                            p.name +
                            " and all their local workouts? This cannot be undone.",
                        )
                      )
                        remove();
                    }}
                  >
                    Delete profile
                  </button>
                </section>
                <section className="panel stack">
                  <h2>Local profiles</h2>
                  <p>
                    Anyone using this browser can switch profiles. Clearing site
                    data removes your workouts.
                  </p>
                  {accounts.map((x) => (
                    <button
                      className="secondary spread"
                      key={x.profile.id}
                      onClick={() => select(x.profile.id)}
                    >
                      {x.profile.name}
                      {x.profile.id === p.id && <Check size={17} />}
                    </button>
                  ))}
                  <button className="text left" onClick={() => setup()}>
                    <Plus size={18} />
                    Create profile
                  </button>
                  <h3>Install Mada Fitness</h3>
                  <p>
                    Use Install app in Chrome or Share → Add to Home Screen in
                    Safari. Open once online to cache the app for offline
                    training.
                  </p>
                </section>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
