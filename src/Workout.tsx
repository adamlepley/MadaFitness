import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Check,
  Play,
  Pause,
  X,
  Timer,
  ArrowLeft,
} from "lucide-react";
import {
  type Active,
  type Entry,
  type Profile,
  type Log,
  type Move,
  library,
  makeMove,
  elapsed,
  completed,
  clock,
  localDay,
  routine,
  planFor,
  type Account,
} from "./model";
import { Options, Select } from "./Profile";

function editAt<T>(items: T[], idx: number, item: T) {
  return items.map((x, i) => (idx === i ? item : x));
}
function AddMove({
  profile,
  add,
  live,
}: {
  profile: Profile;
  add: (move: Move) => void;
  live: boolean;
}) {
  const options = library(profile).sort((a, b) => a.name.localeCompare(b.name));
  const [name, setName] = useState("");
  const [custom, setCustom] = useState("");
  const [mode, setMode] = useState("Reps");
  const choice =
    options.find((x) => x.name === name) ||
    (name === "custom" && custom.trim()
      ? { name: custom.trim(), gear: "Custom", timed: mode === "Minutes" }
      : undefined);
  return (
    <div className="addMove stack">
      <div className="row">
        <div className="grow">
          <Select label="Choose exercise" value={name} change={setName}>
            <option value="">Choose exercise</option>
            <option value="custom">Custom exercise</option>
            {options.map((x) => (
              <option key={x.name}>{x.name}</option>
            ))}
          </Select>
        </div>
        <button
          type="button"
          className="secondary"
          disabled={!choice}
          onClick={() => {
            if (choice) add(makeMove(choice, 1, choice.timed ? 5 : 10, !live));
            setName("");
            setCustom("");
          }}
        >
          <Plus size={18} /> Add
        </button>
      </div>
      {name === "custom" && (
        <>
          <input
            aria-label="Exercise name"
            placeholder="Exercise name"
            maxLength={60}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
          <Options
            label="Track by"
            value={mode}
            items={["Reps", "Minutes"]}
            change={setMode}
          />
        </>
      )}
    </div>
  );
}
function Moves({
  moves,
  unit,
  set,
  live,
  rest,
  start,
  locked,
}: {
  moves: Move[];
  unit: string;
  set: (m: Move[], timer?: number, label?: string) => void;
  live: boolean;
  rest?: number;
  start?: (s: number, label: string) => void;
  locked?: boolean;
}) {
  return (
    <div className="stack">
      {moves.map((m, i) => {
        const update = (sets: Entry[], timer?: number) =>
          set(editAt(moves, i, { ...m, sets }), timer, "Rest");
        return (
          <section className="panel sets" key={i}>
            <div className="spread">
              <div className="grow">
                <h3>{m.name}</h3>
                <small>{m.gear}</small>
              </div>
              <button
                type="button"
                className="icon"
                aria-label={"Remove " + m.name}
                onClick={() => {
                  if (
                    !live ||
                    !m.sets.some((s) => s.done) ||
                    confirm("Remove this exercise and its completed sets?")
                  )
                    set(moves.filter((_, j) => j !== i));
                }}
              >
                <Trash2 size={17} />
              </button>
            </div>
            <div className="setLine headings">
              <span>Set</span>
              <span>{m.timed ? "Minutes" : "Reps"}</span>
              <span>
                {m.timed ? (live ? "Timer" : "") : "Load (" + unit + ")"}
              </span>
              <span>{live ? "Done" : ""}</span>
              <span />
            </div>
            {m.sets.map((s, j) => {
              const change = (part: Partial<Entry>, timer?: number) =>
                update(editAt(m.sets, j, { ...s, ...part }), timer);
              return (
                <div className="setLine" key={j}>
                  <b>{j + 1}</b>
                  <input
                    type="number"
                    inputMode={m.timed ? "decimal" : "numeric"}
                    min={m.timed ? 0.1 : 1}
                    step={m.timed ? 0.1 : 1}
                    max={m.timed ? 1440 : 9999}
                    aria-label={
                      m.name +
                      " set " +
                      (j + 1) +
                      (m.timed ? " minutes" : " reps")
                    }
                    value={s.value}
                    required={!live || s.done}
                    onChange={(e) => change({ value: e.target.value })}
                  />
                  {!m.timed ? (
                    <input
                      type="number"
                      inputMode="decimal"
                      placeholder="–"
                      aria-label={m.name + " set " + (j + 1) + " load"}
                      min="0"
                      max="9999"
                      step="any"
                      value={s.load}
                      onChange={(e) => change({ load: e.target.value })}
                    />
                  ) : live ? (
                    <button
                      type="button"
                      className="text"
                      aria-label={"Time " + m.name}
                      disabled={locked || +s.value <= 0 || +s.value > 1440}
                      onClick={() => start?.(Math.round(+s.value * 60), m.name)}
                    >
                      <Timer size={21} />
                    </button>
                  ) : (
                    <span />
                  )}
                  {live ? (
                    <button
                      type="button"
                      className="done"
                      aria-label={m.name + " set " + (j + 1) + " done"}
                      aria-pressed={s.done}
                      disabled={!s.done && (locked || +s.value <= 0)}
                      onClick={() =>
                        change(
                          { done: !s.done },
                          !s.done && !m.timed ? rest : 0,
                        )
                      }
                    >
                      <Check size={20} />
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    className="icon"
                    aria-label={"Remove set " + (j + 1)}
                    disabled={m.sets.length < 2}
                    onClick={() => update(m.sets.filter((_, k) => j !== k))}
                  >
                    <X size={16} />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              className="text"
              onClick={() =>
                update([...m.sets, { ...m.sets.at(-1)!, done: !live }])
              }
            >
              <Plus size={16} />
              Add set
            </button>
          </section>
        );
      })}
    </div>
  );
}
type Common = { p: Profile; finish: (log: Log) => void; back: () => void };
export function Live({
  p,
  a,
  save,
  finish,
  back,
  discard,
}: Common & { a: Active; save: (a: Active) => void; discard: () => void }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  const paused = a.runningSince === null;
  const seconds = elapsed(a, now);
  const remaining = a.timer ? Math.max(0, a.timer.end - seconds) : 0;
  const patch = (part: Partial<Active>) => save({ ...a, ...part });
  const timer = (s: number, label: string) =>
    s ? { label, end: elapsed(a) + s } : undefined;
  const recorded = completed(a.moves);
  const count = recorded.flatMap((m) => m.sets).length;
  const total = a.moves.flatMap((m) => m.sets).length;
  return (
    <form
      className="narrow stack enter"
      onSubmit={(e) => {
        e.preventDefault();
        if (!count) return;
        if (
          count < total &&
          !confirm(
            "Finish with " +
              count +
              " of " +
              total +
              " sets? Only checked sets will be saved.",
          )
        )
          return;
        finish({
          id: a.id,
          name: a.name,
          date: a.date,
          unit: a.unit,
          seconds: Math.max(1, elapsed(a)),
          moves: recorded,
          notes: a.notes,
        });
      }}
    >
      <button className="text left" type="button" onClick={back}>
        <ArrowLeft size={17} />
        Dashboard
      </button>
      <h1>{a.name}</h1>
      <div className="console panel">
        <div className="spread">
          <div>
            <small>{paused ? "Paused" : "Workout time"}</small>
            <strong className="digits">{clock(seconds)}</strong>
          </div>
          <button
            className="secondary"
            type="button"
            onClick={() => {
              setNow(Date.now());
              patch(
                paused
                  ? { runningSince: Date.now() }
                  : { runningSince: null, seconds: elapsed(a) },
              );
            }}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
        {a.timer && (
          <div className="spread countdown">
            <b className="grow">
              {a.timer.label} · {remaining ? clock(remaining) : "Time’s up"}
            </b>
            <button
              className="icon"
              type="button"
              aria-label="End timer"
              onClick={() => patch({ timer: undefined })}
            >
              <X />
            </button>
          </div>
        )}
        <progress value={count} max={total || 1} />
        <small>
          {count} of {total} sets complete
        </small>
      </div>
      <div className="spread">
        <label>Rest after a strength set</label>
        <Select
          label="Rest timer"
          value={String(a.rest)}
          change={(v) => patch({ rest: +v })}
        >
          {[0, 30, 45, 60, 90, 120, 180].map((n) => (
            <option key={n} value={n}>
              {n ? clock(n) : "Off"}
            </option>
          ))}
        </Select>
      </div>
      <p>
        Tap the timer for a timed exercise. Check each set you finish to include
        it in your log.
      </p>
      <Moves
        moves={a.moves}
        unit={a.unit}
        live
        rest={a.rest}
        locked={paused}
        set={(moves, s, label) =>
          patch({
            moves,
            ...(s !== undefined ? { timer: timer(s, label!) } : {}),
          })
        }
        start={(s, label) => patch({ timer: timer(s, label) })}
      />
      <AddMove
        profile={p}
        live
        add={(m) => patch({ moves: [...a.moves, m] })}
      />
      <label>
        Workout notes
        <textarea
          value={a.notes}
          onChange={(e) => patch({ notes: e.target.value })}
          maxLength={1500}
        />
      </label>
      <button className="primary" disabled={!count}>
        Finish workout
        <Check size={19} />
      </button>
      <button
        className="text danger"
        type="button"
        onClick={() => {
          if (confirm("Discard this workout and all its sets?")) discard();
        }}
      >
        Discard workout
      </button>
    </form>
  );
}
export function Retro({
  account,
  day,
  finish,
  back,
}: {
  account: Account;
  day: string;
  finish: (log: Log) => void;
  back: () => void;
}) {
  const p = account.profile;
  const [key, setKey] = useState(day);
  const [minutes, setMinutes] = useState(String(p.minutes));
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [moves, setMoves] = useState<Move[]>([]);
  const plan = key ? planFor(account, key) : null;
  const unit = p.metric ? "kg" : "lb";
  return (
    <form
      className="narrow stack enter"
      onSubmit={(e) => {
        e.preventDefault();
        finish({
          name: name.trim() || moves[0]?.name || "Workout",
          date: key,
          seconds: +minutes * 60,
          unit,
          id: crypto.randomUUID(),
          moves,
          notes,
        });
      }}
    >
      <div className="spread">
        <h1>Log workout</h1>
        <button
          className="icon"
          type="button"
          onClick={back}
          aria-label="Cancel"
        >
          <X />
        </button>
      </div>
      <p>
        Record a completed workout. Add exercises and sets if you want more
        detail.
      </p>
      <div className="pair">
        <label>
          Date
          <input
            type="date"
            required
            min="1900-01-01"
            max={localDay()}
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
        </label>
        <label>
          Minutes
          <input
            type="number"
            inputMode="numeric"
            required
            min="1"
            max="1440"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
        </label>
      </div>
      <label>
        Workout name
        <input
          required={!moves.length}
          pattern=".*\S.*"
          maxLength={64}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Evening ride"
        />
      </label>
      {plan && !moves.length && (
        <button
          className="secondary"
          type="button"
          onClick={() => {
            setName(plan.type);
            setMinutes(String(plan.minutes));
            setMoves(
              routine(p, plan, key).map((m) => ({
                ...m,
                sets: m.sets.map((s) => ({ ...s, done: true })),
              })),
            );
          }}
        >
          Use planned workout · {plan.type}
        </button>
      )}
      <Moves moves={moves} unit={unit} set={setMoves} live={false} />
      <AddMove profile={p} live={false} add={(m) => setMoves([...moves, m])} />
      <label>
        Notes
        <textarea
          value={notes}
          maxLength={1500}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>
      <button className="primary">
        Save workout
        <Check size={18} />
      </button>
    </form>
  );
}
