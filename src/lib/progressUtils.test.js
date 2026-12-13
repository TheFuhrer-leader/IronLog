import test from "node:test";
import assert from "node:assert/strict";
import { getWeeklyWorkoutCounts } from "./progressUtils.js";

test("counts workouts on the correct days of the current week", () => {
  const workouts = [
    { workout_date: "2026-12-07" },
    { workout_date: "2026-12-07" },
    { workout_date: "2026-12-09" },
    { workout_date: "2026-12-13" },
    { workout_date: "2026-12-01" },
  ];

  const result = getWeeklyWorkoutCounts(workouts, new Date(2026, 11, 13));

  assert.deepEqual(
    result.map((day) => day.sessions),
    [2, 0, 1, 0, 0, 0, 1]
  );
});

test("returns zero sessions for every day when there are no workouts", () => {
  const result = getWeeklyWorkoutCounts([], new Date(2026, 11, 13));

  assert.equal(result.length, 7);
  assert.deepEqual(
    result.map((day) => day.sessions),
    [0, 0, 0, 0, 0, 0, 0]
  );
});