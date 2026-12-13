
export function getWeeklyWorkoutCounts(workouts = [], today = new Date()) {
  const monday = new Date(today);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const weeklyData = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const count = workouts.filter(
      (workout) =>
        String(workout.workout_date).slice(0, 10) === dateKey
    ).length;

    weeklyData.push({
      day: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      sessions: count,
    });
  }

  return weeklyData;
}
