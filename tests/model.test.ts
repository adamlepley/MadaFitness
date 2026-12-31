import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  library,
  planFor,
  types,
  goals,
  routine,
  streak,
  shift,
  convert,
  elapsed,
  launch,
  localDay,
  type Account,
  type Log,
} from "../src/model";
const account = (): Account => ({
  profile: { ...fresh(), since: "2026-01-01" },
  calendar: {},
  history: [],
});
test("local dates, rest days and one-off overrides", () => {
  const a = account();
  assert.equal(shift("2026-03-08", 1), "2026-03-09");
  assert.equal(planFor(a, "2026-01-05")?.type, "Full body");
  assert.equal(planFor(a, "2026-01-06"), null);
  a.calendar["2026-01-05"] = null;
  assert.equal(planFor(a, "2026-01-05"), null);
  a.profile.goal = goals[2];
  assert.equal(planFor(a, "2026-01-12")?.type, "Cardio");
});
test("equipment changes constrain every routine and preserve bodyweight fallback", () => {
  const p = fresh();
  assert.ok(library(p).some((x) => x.name === "Lat pulldown"));
  p.gear = [];
  for (const type of types)
    for (const minutes of [15, 20, 30, 45, 60]) {
      const moves = routine(p, { type, minutes, time: "08:00" }, localDay());
      assert.ok(
        moves.every((m) => m.gear === "Bodyweight" && m.sets.length > 0),
      );
      assert.ok(moves.length >= 3);
    }
  p.gear = [
    {
      name: "Gym rower",
      id: "1",
      category: "Cardio",
      on: true,
      uses: ["rowing machine"],
    },
  ];
  assert.equal(
    routine(p, { type: "Cardio", minutes: 20, time: "07:00" }, localDay())[1]
      .gear,
    "Gym rower",
  );
});
test("clock survives serialization and pauses", () => {
  const a = launch(fresh(), { type: "Full body", minutes: 30, time: "08:00" });
  assert.equal(
    elapsed(JSON.parse(JSON.stringify(a)), a.runningSince! + 7654),
    7,
  );
  assert.equal(elapsed({ ...a, seconds: 7, runningSince: null }), 7);
});
test("convert units and preserve blank values", () => {
  const p = fresh();
  assert.equal(convert(p).height, "");
  const cm = convert({ ...p, height: "5", inches: "11", weight: "180" });
  assert.equal(cm.height, "180.3");
  assert.equal(convert({ ...p, ...cm }).inches, "11");
});
test("weekly streak allows current week in progress and skips duplicates", () => {
  const logs = ["2026-01-06", "2026-01-07", "2025-12-30"].map(
    (date) => ({ date }) as Log,
  );
  assert.equal(streak(logs, "2026-01-12"), 2);
  assert.equal(streak(logs, "2026-01-19"), 0);
});
